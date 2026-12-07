import AnimatedCode from "@/components/animated-code";
import Board from "@/components/board";
import Button from "@/components/button";
import Video from "@/components/video";

import { createPuzzle } from "@/game/initial-state";
import {
  generateRandomCode,
  hasWon,
  isReachable,
  toggleCell,
} from "@/game/logic";
import { createTarget } from "@/game/target-state";

import {
  Flower,
  House,
  RotateCw,
  ShieldCheck,
  Wifi,
} from "lucide-react-native";

import { useFormattedDate } from "@/utils/date";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import LanguageSwitch from "./language-switch";
import TorchButton from "./light";

const SIZE = 4;
// Code de synchronisation du cas 1 (Storydraft V1.3), attendu par le serveur : ECAP-SERVER/src/scenario.js.
const SYNCCODE = "RSV2";
const TARGET = createTarget(SIZE);
const BOARD_PANEL_PADDING = 14;
const BOARD_CONTENT_PADDING = 4;
// Même espacement que les cases du plateau (src/components/board.tsx).
const BOARD_GAP = 5;
// Padding et bordure du panneau, des deux côtés.
const BOARD_PANEL_INSET = BOARD_PANEL_PADDING * 2 + 2;
// Hauteurs fixes de l'en-tête et du pied des panneaux : le plateau se calcule sans les mesurer.
const PANEL_HEADER_HEIGHT = 46;
const PANEL_FOOTER_HEIGHT = 26;
const MAIN_GAP = 18;
const SIDEBAR_MIN_WIDTH = 300;

if (__DEV__ && !isReachable(createPuzzle(SIZE), TARGET, SIZE)) {
  console.warn(
    "Lights Out : l'état cible (src/game/target-state.ts) est impossible à atteindre depuis l'état initial.",
  );
}

export default function Home() {
  const { width, height } = useWindowDimensions();
  const compact = height < 500;

  const [board, setBoard] = useState(() => createPuzzle(SIZE));
  const [isReady, setIsReady] = useState(false);
  const [showCode, setShowCode] = useState(generateRandomCode());
  // Le panneau du plateau prend juste la largeur du plateau carré, la colonne de droite le reste.
  // On part de hauteurs qui ne dépendent pas de la largeur, sinon le panneau se rétrécit en boucle.
  const [mainSize, setMainSize] = useState({ width: 0, height: 0 });
  const boardSide =
    mainSize.height > 0
      ? Math.floor(
          Math.min(
            mainSize.height -
              BOARD_PANEL_INSET -
              PANEL_HEADER_HEIGHT -
              PANEL_FOOTER_HEIGHT -
              BOARD_CONTENT_PADDING * 2,
            mainSize.width - MAIN_GAP - SIDEBAR_MIN_WIDTH - BOARD_PANEL_INSET,
          ),
        )
      : 0;

  const { t } = useTranslation();

  useEffect(() => {
    setBoard(createPuzzle(SIZE));
    setIsReady(true);
  }, []);

  const solved = hasWon(board, TARGET);

  useEffect(() => {
    setShowCode(hasWon(board, TARGET) ? SYNCCODE : generateRandomCode());
  }, [board]);

  function handleCellPress(row: number, col: number) {
    if (!isReady) return;

    const nextBoard = toggleCell(board, row, col, SIZE);
    setBoard(nextBoard);
    setShowCode(hasWon(nextBoard, TARGET) ? SYNCCODE : generateRandomCode());
  }

  function restartGame() {
    setBoard(createPuzzle(SIZE));
  }

  const formattedDate = useFormattedDate();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar hidden barStyle="light-content" />

      <View style={[styles.container, compact && styles.compactContainer]}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <House size={22} color="#7DD3FC" strokeWidth={1.8} />
            </View>

            <View>
              <Text style={styles.brandName}>NEXORA</Text>
              <Text style={styles.brandSubtitle}>INTELLIGENT LIVING</Text>
            </View>
          </View>

          <View style={styles.headerCenter}>
            <Text style={styles.pageTitle}>{t("control_center")}</Text>
            <Text style={styles.pageSubtitle}>{t("slogan")}</Text>
          </View>

          <View style={styles.headerRight}>
            <Text style={styles.date}>{formattedDate}</Text>

            <View style={styles.connectionBadge}>
              <View style={styles.onlineDot} />
              <Wifi size={15} color="#7DD3FC" />
              <Text style={styles.connectionText}>{t("active")}</Text>
            </View>
          </View>
        </View>

        <View
          style={styles.main}
          onLayout={({ nativeEvent: { layout } }) => {
            const width = Math.floor(layout.width);
            const height = Math.floor(layout.height);
            // Ne rerend que si la taille change vraiment (évite toute boucle de mise en page).
            setMainSize((current) =>
              current.width === width && current.height === height
                ? current
                : { width, height },
            );
          }}
        >
          <View
            style={[
              styles.panel,
              // Largeur exacte du plateau. Pas de flex hérité : sur Android, il prenait le pas sur width.
              boardSide > 0
                ? { width: boardSide + BOARD_PANEL_INSET }
                : styles.panelFallback,
            ]}
          >
            <View style={styles.panelHeader}>
              <View>
                <Text style={styles.eyebrow}>{t("auto")}</Text>
                <Text style={styles.panelTitle}>{t("domotic")}</Text>
              </View>

              <View style={styles.secureBadge}>
                <ShieldCheck size={15} color="#7DD3FC" />
                <Text style={styles.secureText}>{t("local")}</Text>
              </View>
            </View>

            <View style={styles.panelContent}>
              <View style={styles.boardFrame}>
                {boardSide > 0 && (
                  <Board
                    board={board}
                    size={SIZE}
                    side={boardSide}
                    gap={BOARD_GAP}
                    onCellPress={handleCellPress}
                  />
                )}
              </View>
            </View>

            <View style={styles.panelFooter}>
              <View style={styles.footerDot} />
              <Text numberOfLines={1} style={styles.footerText}>
                {t("touch")}
              </Text>
            </View>
          </View>

          {/* Même en-tête, même pied et même espacement que le plateau : une commande par rangée */}
          <View style={[styles.panel, styles.commandsPanel]}>
            <View style={styles.panelHeader}>
              <View>
                <Text style={styles.eyebrow}>{t("items")}</Text>
                <Text style={styles.panelTitle}>{t("items_commands")}</Text>
              </View>

              {/* Code d'état compact, juste au-dessus des commandes : point rouge, tout vert une fois l'état atteint */}
              <View style={[styles.codeChip, solved && styles.codeChipSolved]}>
                <Text style={styles.codeLabel}>
                  {t("state_code").toUpperCase()}
                </Text>
                <AnimatedCode code={showCode} solved={solved} fontSize={18} />
                <View
                  style={[
                    styles.statusIndicator,
                    solved && styles.statusIndicatorSolved,
                  ]}
                />
              </View>
            </View>

            <View style={[styles.panelContent, styles.commandRows]}>
              <View style={[styles.commandRow, styles.languageRow]}>
                {/* Enveloppe : LanguageSwitch se cale à gauche (alignSelf) */}
                <View>
                  <LanguageSwitch />
                </View>
              </View>

              <View style={styles.commandRow}>
                <TorchButton buttonStyle={styles.commandButton} />
              </View>

              <View style={styles.commandRow}>
                <Video buttonStyle={styles.commandButton} />
              </View>

              <View style={styles.commandRow}>
                <Button
                  icon={<Flower color="#7DD3FC" size={21} />}
                  onPress={() => {}}
                  mainText={t("relax")}
                  secondText={t("no_relax")}
                  disabled
                  style={styles.commandButton}
                />
              </View>

              <View style={styles.commandRow}>
                <Button
                  icon={<RotateCw color="#7DD3FC" size={21} />}
                  onPress={restartGame}
                  mainText={t("reset")}
                  style={styles.commandButton}
                />
              </View>
            </View>

            <View style={styles.panelFooter}>
              <View style={styles.footerDot} />
              <Text numberOfLines={1} style={styles.footerText}>
                {t("secure")}
              </Text>
            </View>
          </View>
        </View>

        {/* BARRE INFÉRIEURE */}
        <View style={styles.bottomBar}>
          <Text style={styles.bottomBrand}>
            NEXORA <Text style={styles.bottomMuted}>/ HOME OS 04.2</Text>
          </Text>

          <Text style={styles.bottomVersion}>V.04.2.19</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#050914",
  },
  container: {
    flex: 1,
    paddingHorizontal: 26,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: "#050914",
  },
  compactContainer: {
    paddingTop: 4,
    paddingBottom: 3,
  },

  // En-tête
  header: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
    paddingBottom: 14,
    marginBottom: 14,
    gap: 16,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minWidth: 175,
  },
  brandIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#38BDF855",
    backgroundColor: "#0C2035",
    justifyContent: "center",
    alignItems: "center",
  },
  brandName: {
    color: "#F0F9FF",
    fontSize: 20,
    fontWeight: "300",
    letterSpacing: 5,
  },
  brandSubtitle: {
    color: "#7DD3FC",
    fontSize: 8,
    letterSpacing: 2,
    marginTop: 3,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  pageTitle: {
    color: "#F1F5F9",
    fontSize: 19,
    fontWeight: "600",
  },
  pageSubtitle: {
    color: "#64748B",
    fontSize: 11,
    marginTop: 4,
  },
  connectionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#38BDF833",
    backgroundColor: "#0C2035",
    borderRadius: 9,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4ADE80",
  },
  connectionText: {
    color: "#BAE6FD",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // Disposition principale
  main: {
    flex: 1,
    minHeight: 0,
    flexDirection: "row",
    gap: MAIN_GAP,
  },

  // Plateau
  panel: {
    minWidth: 0,
    minHeight: 0,
    backgroundColor: "#0B1424",
    borderWidth: 1,
    borderColor: "#26364B",
    borderRadius: 18,
    padding: BOARD_PANEL_PADDING,
  },

  panelHeader: {
    height: PANEL_HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },

  panelContent: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: BOARD_CONTENT_PADDING,
  },

  boardFrame: {
    width: "100%",
    flex: 1,
    minHeight: 0,
    alignSelf: "center",
  },

  panelFooter: {
    height: PANEL_FOOTER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    flexShrink: 0,
  },
  eyebrow: {
    color: "#7DD3FC",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 2,
  },
  panelTitle: {
    color: "#F1F5F9",
    fontSize: 19,
    fontWeight: "600",
    marginTop: 5,
  },
  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "#0C2035",
    borderWidth: 1,
    borderColor: "#38BDF833",
    borderRadius: 8,
  },
  secureText: {
    color: "#7DD3FC",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },

  footerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#38BDF8",
  },
  footerText: {
    color: "#64748B",
    fontSize: 9,
    letterSpacing: 1,
  },

  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F87171",
  },
  statusIndicatorSolved: {
    backgroundColor: "#4ADE80",
  },

  // Code d'état compact, dans l'en-tête du panneau des commandes
  codeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: "#F8717155",
    backgroundColor: "#07101D",
  },
  codeChipSolved: {
    borderColor: "#4ADE8088",
  },
  codeLabel: {
    color: "#7DD3FC",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  languageRow: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#ffffff0f",
  },
  headerRight: {
    alignItems: "flex-end",
    gap: 8,
  },
  date: {
    color: "#CBD5E1",
    fontSize: 12,
  },

  // Commandes : une par rangée du plateau
  commandsPanel: {
    flex: 1,
  },
  panelFallback: {
    flex: 1,
  },
  commandRows: {
    alignItems: "stretch",
    gap: BOARD_GAP,
  },
  commandRow: {
    flex: 1,
    minHeight: 0,
  },
  commandButton: {
    height: "100%",
  },

  bottomBar: {
    minHeight: 29,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
  },
  bottomBrand: {
    color: "#7DD3FC",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
  },
  bottomMuted: {
    color: "#52647B",
    fontSize: 9,
    letterSpacing: 1,
  },
  bottomVersion: {
    color: "#64748B",
    fontSize: 9,
  },
});
