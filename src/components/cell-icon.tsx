import { CELLS } from "@/data/cells";
import { ITEMS_IMAGES, ITEMS_SPRITES } from "@/data/images";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import ItemSprite from "./item-sprite";

interface CellIconProps {
  pos: { x: number; y: number };
  isOn: boolean;
  size: number;
}

// Tailles dérivées de la case : rien n'est mesuré, l'affichage ne peut pas osciller.
const IMAGE_RATIO = 0.7;
const FONT_RATIO = 0.105;

// Objets dont l'état allumé (le but) se montre fermé : les stores.
const INVERTED_ITEMS = new Set(["blinder", "velux_blinder"]);

const CellIcon = ({ pos, isOn, size }: CellIconProps) => {
  const cellData = CELLS.find((cell) => cell.x === pos.x && cell.y === pos.y);
  const { t } = useTranslation();

  if (!cellData) return null;

  const shownOn = INVERTED_ITEMS.has(cellData.item) ? !isOn : isOn;
  const sprite = ITEMS_SPRITES[cellData.image];
  const img = ITEMS_IMAGES[`${cellData.image}_${shownOn ? "on" : "off"}`];
  const imageSize = Math.floor(size * IMAGE_RATIO);
  const fontSize = Math.max(10, Math.round(size * FONT_RATIO));

  return (
    <View pointerEvents="none" style={styles.container}>
      {sprite ? (
        <ItemSprite sprite={sprite} isOn={shownOn} size={imageSize} />
      ) : (
        <Image
          source={img}
          style={{ width: imageSize, height: imageSize }}
          contentFit="contain"
        />
      )}

      <View style={styles.textContainer}>
        <Text numberOfLines={1} style={[styles.item, { fontSize }]}>
          {t(cellData.item)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Image au-dessus, nom en dessous, répartis dans la hauteur de la case.
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "space-evenly",
    paddingHorizontal: 4,
  },
  textContainer: {
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
  },
  item: {
    color: "#F0F9FF",
    fontWeight: "700",
    textAlign: "center",
  },
  position: {
    color: "#7DD3FC",
    fontWeight: "500",
    fontSize: 12,
    textAlign: "center",
  },
});

export default CellIcon;
