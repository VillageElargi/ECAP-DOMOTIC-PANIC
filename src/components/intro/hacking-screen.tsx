import { useEffect, useEffectEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Animated,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

type Props = {
  onComplete: () => void;
};

type Status = "ok" | "warn" | "info";

type Line = {
  id: number;
  time: string;
  text: string;
  // Nombre de caractères déjà « tapés ».
  shown: number;
  kind: "cmd" | "out" | "err";
  progress?: number;
  status?: Status;
};

type Step = {
  // Clé de traduction commands.<cmd> : les textes restent ceux des fichiers de langue.
  cmd: number;
  status: Status;
  // Durée de la barre de progression, en ticks ; sans barre, juste une courte pause.
  progress?: number;
  crash?: boolean;
  output?: () => string[];
};

// Une image du plantage : tout est tiré au hasard dans l'intervalle, jamais pendant le rendu.
type Slice = { top: number; height: number; offset: number; tint?: string };
type Frame = {
  dx: number;
  dy: number;
  skew: number;
  rgb: number;
  slices: Slice[];
  overlay?: "white" | "red" | "black";
  header: string;
  banner?: { text: string; top: number; left: number };
};

const TICK_MS = 28;
const CHARS_PER_TICK = 3;
const MAX_LINES = 22;
const SCANLINES = 90;
// Durée du plantage : environ 2 secondes.
const CRASH_TICKS = 70;
const MONO = Platform.select({ ios: "Menlo", default: "monospace" });
const HEADER = "ssh root@192.168.1.42 — nexora-gw";
const GLYPHS = "█▓▒░#@%&$*<>/\\|~^¤§ØÆ∆≠01";
const RED = "#FF3355";
const CYAN = "#22D3EE";

const randInt = (min: number, max: number) =>
  min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(items: readonly T[]) => items[randInt(0, items.length - 1)];

const hex = (bytes: number) =>
  Array.from({ length: bytes }, () =>
    randInt(0, 255).toString(16).padStart(2, "0"),
  ).join(" ");

const pointer = (digits: number) =>
  `0x${Array.from({ length: digits }, () => randInt(0, 15).toString(16)).join("")}`;

const address = () => `0x${randInt(0, 0xffff).toString(16).padStart(4, "0")}`;

const corrupt = (text: string, rate: number) =>
  Array.from(text, (char) =>
    char !== " " && Math.random() < rate ? pick([...GLYPHS]) : char,
  ).join("");

// Messages d'un noyau qui s'effondre, déversés pendant le plantage.
const panicLine = () =>
  pick([
    () =>
      `kernel: nexora-gw[${randInt(300, 999)}]: segfault at ${pointer(8)} ip ${pointer(12)} error ${randInt(4, 7)}`,
    () =>
      `watchdog: BUG: soft lockup - CPU#${randInt(0, 3)} stuck for ${randInt(12, 40)}s!`,
    () =>
      `relay_ctl: bus error on /dev/relay${randInt(0, 15)} (code ${pointer(4)})`,
    () => "[!] integrity check failed: /opt/nexora/core.bin",
    () => `Call trace: <${pointer(8)}> nx_sync+0x${randInt(16, 255).toString(16)}/0x400`,
    () => `${address()}  ${hex(14)}`,
    () => "Kernel panic - not syncing: Fatal exception in interrupt",
  ])();

const crashFrame = (): Frame => {
  const { width, height } = Dimensions.get("window");

  return {
    dx: randInt(-34, 34),
    dy: randInt(-10, 10),
    skew: randInt(-6, 6),
    rgb: Math.random() < 0.7 ? randInt(4, 14) : 0,
    slices: Array.from({ length: randInt(2, 4) }, () => {
      const sliceHeight = randInt(10, Math.round(height * 0.16));
      return {
        top: randInt(0, height - sliceHeight),
        height: sliceHeight,
        offset: randInt(-width * 0.12, width * 0.12),
        tint: pick([undefined, undefined, RED, CYAN]),
      };
    }),
    overlay: pick([
      undefined,
      undefined,
      undefined,
      undefined,
      "white",
      "red",
      "black",
    ] as const),
    header: corrupt(HEADER, 0.5),
    banner:
      Math.random() < 0.45
        ? {
            text: pick([
              "FATAL ERROR",
              "SYSTEM HALTED",
              "CORE DUMPED",
              "0xDEADBEEF",
              "KERNEL PANIC",
            ]),
            top: randInt(15, 70),
            left: randInt(5, 55),
          }
        : undefined,
  };
};

// Le déroulé : chaque commande n'apparaît qu'une fois, avec un rythme et un résultat crédibles.
const PLAN: Step[] = [
  { cmd: 1, status: "ok" },
  { cmd: 2, status: "ok", progress: 16 },
  {
    cmd: 3,
    status: "info",
    output: () => ["mac 3c:71:bf:a4:09:e2   vendor NEXORA SA   ttl 64"],
  },
  {
    cmd: 4,
    status: "ok",
    progress: 20,
    output: () => [
      "22/tcp    filtered   ssh",
      "443/tcp   closed     https",
      "8080/tcp  open       nexora-gw",
    ],
  },
  { cmd: 5, status: "ok" },
  { cmd: 6, status: "ok", progress: 18 },
  {
    cmd: 7,
    status: "ok",
    output: () => [`${address()}  ${hex(12)}`, `${address()}  ${hex(12)}`],
  },
  { cmd: 8, status: "ok", progress: 10 },
  {
    cmd: 9,
    status: "ok",
    output: () => ["uid=0(root) gid=0(root) groups=0(root),27(domotic)"],
  },
  { cmd: 10, status: "warn", crash: true },
  { cmd: 11, status: "ok", progress: 16 },
  { cmd: 12, status: "ok", progress: 26 },
];

const STATUS_LABEL: Record<Status, string> = {
  ok: "[  OK  ]",
  warn: "[ WARN ]",
  info: "[ INFO ]",
};

const progressBar = (percent: number) => {
  const filled = Math.round(percent / 5);
  return `[${"#".repeat(filled)}${".".repeat(20 - filled)}] ${String(percent).padStart(3)}%`;
};

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

type ScreenProps = {
  lines: Line[];
  header: string;
  elapsed: number;
  stats: { cpu: number; mem: number; pkt: number };
  alert: boolean;
  // Couleur unique de tout le texte : sert aux copies décalées rouge et cyan du plantage.
  tint?: string;
};

// L'écran du terminal, sans effet : le plantage en superpose des copies décalées et découpées.
function Screen({ lines, header, elapsed, stats, alert, tint }: ScreenProps) {
  const tinted = tint ? { color: tint } : undefined;
  const last = lines.at(-1);
  const waiting =
    last !== undefined &&
    last.shown >= last.text.length &&
    last.progress === undefined;

  return (
    <View style={styles.screen}>
      <View
        style={[
          styles.header,
          alert && styles.headerAlert,
          tint !== undefined && styles.transparent,
        ]}
      >
        <Text style={[styles.headerText, tinted]}>{header}</Text>
        <Text style={[styles.headerText, tinted]}>tty1 · {clock(elapsed)}</Text>
        <Text style={[styles.live, alert && styles.liveAlert, tinted]}>
          {alert ? "▲ ALERT" : "● LIVE"}
        </Text>
      </View>

      <View style={styles.terminal}>
        <Text style={[styles.banner, tinted]}>
          NEXORA GW-04 · firmware 04.2.19 · secure shell
        </Text>

        {lines.map((line) => {
          const typing = line.shown < line.text.length;
          const text = typing ? line.text.slice(0, line.shown) : line.text;

          if (line.kind !== "cmd") {
            return (
              <Text
                key={line.id}
                numberOfLines={1}
                style={[
                  styles.output,
                  line.kind === "err" && styles.errText,
                  tinted,
                ]}
              >
                {text}
              </Text>
            );
          }

          return (
            <View key={line.id} style={styles.row}>
              <Text style={[styles.time, tinted]}>{line.time}</Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.command,
                  line.status === "warn" && styles.warnText,
                  tinted,
                ]}
              >
                <Text style={[styles.prompt, tinted]}>root@nexora:~# </Text>
                {text}
                {typing ? "▋" : ""}
              </Text>
              {line.progress !== undefined && (
                <Text style={[styles.progress, tinted]}>
                  {progressBar(line.progress)}
                </Text>
              )}
              {line.status && (
                <Text style={[styles.status, styles[line.status], tinted]}>
                  {STATUS_LABEL[line.status]}
                </Text>
              )}
            </View>
          );
        })}

        {waiting && <Text style={[styles.cursor, tinted]}>▋</Text>}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, tinted]}>CPU {stats.cpu}%</Text>
        <Text style={[styles.footerText, tinted]}>MEM {stats.mem}M/1024M</Text>
        <Text style={[styles.footerText, tinted]}>
          RX {stats.pkt.toFixed(1)}k pkt/s
        </Text>
        <Text style={[styles.footerText, tinted]}>AES-256 · TLS 1.3</Text>
      </View>
    </View>
  );
}

export default function HackingScreen({ onComplete }: Props) {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();
  const [lines, setLines] = useState<Line[]>([]);
  const [alert, setAlert] = useState(false);
  const [frame, setFrame] = useState<Frame | null>(null);
  const [stats, setStats] = useState({ cpu: 12, mem: 318, pkt: 0.4 });
  const [elapsed, setElapsed] = useState(0);
  const [flicker] = useState(() => new Animated.Value(1));

  // Fonctions d'effet : l'animation ne redémarre pas quand le parent rerend (onComplete est une flèche).
  const finish = useEffectEvent(() => onComplete());
  const translate = useEffectEvent((cmd: number) =>
    t(`commands.${cmd}`).replace(/^>\s*/, ""),
  );

  useEffect(() => {
    const start = Date.now();
    const all: Line[] = [];
    let nextId = 0;
    let crashing = false;

    const stamp = () =>
      `[${((Date.now() - start) / 1000).toFixed(3).padStart(7)}]`;
    const add = (line: Omit<Line, "id" | "time">) => {
      const created = { ...line, id: nextId++, time: stamp() };
      all.push(created);
      return created;
    };

    // Chaque `yield` attend un tick : le déroulé se lit comme un script.
    function* script(): Generator<void, void, void> {
      for (const step of PLAN) {
        const text = translate(step.cmd);
        const line = add({ kind: "cmd", text, shown: 0 });

        for (let shown = 0; shown < text.length; shown += CHARS_PER_TICK) {
          line.shown = shown;
          yield;
        }
        line.shown = text.length;

        if (step.progress) {
          for (let tick = 1; tick <= step.progress; tick++) {
            line.progress = Math.round((tick / step.progress) * 100);
            yield;
          }
        } else {
          for (let pause = 0; pause < 4; pause++) yield;
        }

        line.progress = undefined;
        line.status = step.status;

        if (step.crash) {
          // Tout l'écran part en vrille, le noyau déverse ses erreurs, puis le calme revient.
          crashing = true;
          setAlert(true);
          for (let tick = 0; tick < CRASH_TICKS; tick++) {
            if (tick % 2 === 0) {
              const panic = panicLine();
              add({ kind: "err", text: panic, shown: panic.length });
            }
            yield;
          }
          crashing = false;
          setFrame(null);
          setAlert(false);
          for (let pause = 0; pause < 10; pause++) yield;
        }

        for (const output of step.output?.() ?? []) {
          add({ kind: "out", text: output, shown: output.length });
          yield;
        }
        yield;
      }

      for (let pause = 0; pause < 25; pause++) yield;
      finish();
    }

    const run = script();
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      if (tick % 12 === 0) {
        setStats({
          cpu: crashing ? 100 : randInt(35, 94),
          mem: crashing ? 1024 : randInt(300, 520),
          pkt: Math.round(Math.random() * 40) / 10 + 0.8,
        });
        setElapsed(Math.floor((Date.now() - start) / 1000));
      }
      if (run.next().done) clearInterval(timer);

      // Copie de chaque ligne : l'état React ne doit pas partager les objets que le script modifie.
      const visible = all.slice(-MAX_LINES).map((line) => ({ ...line }));
      if (crashing && tick % 2 === 0) {
        setFrame(crashFrame());
        for (const line of visible) line.text = corrupt(line.text, 0.18);
      }
      if (!crashing || tick % 2 === 0) setLines(visible);
    }, TICK_MS);

    const flickerLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(flicker, {
          toValue: 0.93,
          duration: 90,
          useNativeDriver: true,
        }),
        Animated.timing(flicker, {
          toValue: 1,
          duration: 1400,
          useNativeDriver: true,
        }),
      ]),
    );
    flickerLoop.start();

    return () => {
      clearInterval(timer);
      flickerLoop.stop();
    };
  }, [flicker]);

  const screenProps = {
    lines,
    header: frame?.header ?? HEADER,
    elapsed,
    stats,
    alert,
  };
  const size = { width, height };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.fill,
          { opacity: flicker },
          frame && {
            transform: [
              { translateX: frame.dx },
              { translateY: frame.dy },
              { skewX: `${frame.skew}deg` },
            ],
          },
        ]}
      >
        <Screen {...screenProps} />
      </Animated.View>

      {frame && (
        <View pointerEvents="none" style={styles.fill}>
          {/* Séparation des couleurs : deux copies rouge et cyan, décalées */}
          {frame.rgb > 0 && (
            <>
              <View
                style={[
                  styles.copy,
                  size,
                  { left: frame.dx - frame.rgb, top: frame.dy },
                ]}
              >
                <Screen {...screenProps} tint={RED} />
              </View>
              <View
                style={[
                  styles.copy,
                  size,
                  { left: frame.dx + frame.rgb, top: frame.dy },
                ]}
              >
                <Screen {...screenProps} tint={CYAN} />
              </View>
            </>
          )}

          {/* Déchirures : des bandes de l'écran glissent sur le côté */}
          {frame.slices.map((slice, index) => (
            <View
              key={index}
              style={[
                styles.slice,
                { top: slice.top, height: slice.height },
              ]}
            >
              <View
                style={[
                  styles.sliceContent,
                  size,
                  { top: -slice.top, left: slice.offset },
                ]}
              >
                <Screen {...screenProps} tint={slice.tint} />
              </View>
            </View>
          ))}

          {frame.overlay && (
            <View style={[styles.fill, styles[frame.overlay]]} />
          )}

          {frame.banner && (
            <Text
              style={[
                styles.crashBanner,
                {
                  top: `${frame.banner.top}%`,
                  left: `${frame.banner.left}%`,
                },
              ]}
            >
              {frame.banner.text}
            </Text>
          )}
        </View>
      )}

      {/* Lignes de balayage d'un vieil écran, fixes et discrètes */}
      <View pointerEvents="none" style={styles.scanlines}>
        {Array.from({ length: SCANLINES }, (_, index) => (
          <View key={index} style={styles.scanline} />
        ))}
      </View>

      {alert && <View pointerEvents="none" style={styles.alertWash} />}
    </View>
  );
}

const GREEN = "#4ADE80";
const DIM = "#2F6B45";
const BACKGROUND = "#010402";
// Décalage des sorties : elles s'alignent sous le texte des commandes, après l'horodatage et l'invite.
const OUTPUT_INDENT = 112;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
    overflow: "hidden",
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
  screen: {
    flex: 1,
  },
  copy: {
    position: "absolute",
    opacity: 0.55,
  },
  slice: {
    position: "absolute",
    left: 0,
    right: 0,
    overflow: "hidden",
    backgroundColor: BACKGROUND,
  },
  sliceContent: {
    position: "absolute",
    backgroundColor: BACKGROUND,
  },
  transparent: {
    backgroundColor: "transparent",
    borderBottomColor: "transparent",
  },
  white: {
    backgroundColor: "#F0FFF4CC",
  },
  red: {
    backgroundColor: "#DC262699",
  },
  black: {
    backgroundColor: "#000000E6",
  },
  crashBanner: {
    position: "absolute",
    color: "#FFFFFF",
    backgroundColor: "#DC2626",
    fontFamily: MONO,
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  header: {
    height: 34,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: "#06140B",
    borderBottomWidth: 1,
    borderBottomColor: "#123522",
  },
  headerAlert: {
    backgroundColor: "#2A0A0A",
    borderBottomColor: "#7F1D1D",
  },
  headerText: {
    color: "#7FB894",
    fontSize: 11,
    fontFamily: MONO,
  },
  live: {
    color: GREEN,
    fontSize: 11,
    fontFamily: MONO,
  },
  liveAlert: {
    color: "#F87171",
  },
  terminal: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 18,
    gap: 7,
  },
  banner: {
    color: DIM,
    fontSize: 13,
    fontFamily: MONO,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  time: {
    color: DIM,
    fontSize: 14,
    fontFamily: MONO,
  },
  prompt: {
    color: "#22A35A",
  },
  command: {
    flex: 1,
    color: "#B9F5CF",
    fontSize: 16,
    fontFamily: MONO,
  },
  warnText: {
    color: "#FCA5A5",
  },
  output: {
    color: "#5FA77A",
    fontSize: 14,
    fontFamily: MONO,
    paddingLeft: OUTPUT_INDENT,
  },
  errText: {
    color: "#F87171",
  },
  progress: {
    color: "#7DD3FC",
    fontSize: 14,
    fontFamily: MONO,
  },
  status: {
    fontSize: 14,
    fontFamily: MONO,
    fontWeight: "700",
  },
  ok: {
    color: GREEN,
  },
  warn: {
    color: "#FBBF24",
  },
  info: {
    color: "#7DD3FC",
  },
  cursor: {
    color: GREEN,
    fontSize: 16,
    fontFamily: MONO,
    paddingLeft: OUTPUT_INDENT,
  },
  footer: {
    height: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    borderTopWidth: 1,
    borderTopColor: "#123522",
  },
  footerText: {
    color: DIM,
    fontSize: 10,
    fontFamily: MONO,
  },
  scanlines: {
    ...StyleSheet.absoluteFill,
    justifyContent: "space-between",
  },
  scanline: {
    height: 1,
    backgroundColor: "#000000",
    opacity: 0.35,
  },
  alertWash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#EF44441A",
  },
});
