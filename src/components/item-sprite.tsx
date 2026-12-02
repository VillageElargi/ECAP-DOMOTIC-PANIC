import type { ITEMS_SPRITES } from "@/data/images";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { View } from "react-native";

interface ItemSpriteProps {
  sprite: (typeof ITEMS_SPRITES)[string];
  isOn: boolean;
  // Côté de l'image, fourni par la case : pas de mesure, donc pas d'oscillation.
  size: number;
}

// Une seule animation : allumé est la première image, éteint la dernière. Un changement d'état
// en cours de route repart de l'image affichée, dans l'autre sens.
const ItemSprite = ({ sprite, isOn, size }: ItemSpriteProps) => {
  const { source, frames, columns, frameMs } = sprite;
  const target = isOn ? 0 : frames - 1;
  const [frame, setFrame] = useState(target);

  useEffect(() => {
    if (frame === target) return;

    const timer = setTimeout(
      () => setFrame((current) => current + (target > current ? 1 : -1)),
      frameMs,
    );

    return () => clearTimeout(timer);
  }, [frame, frameMs, target]);

  const rows = Math.ceil(frames / columns);

  return (
    <View style={{ width: size, height: size, overflow: "hidden" }}>
      <Image
        source={source}
        contentFit="fill"
        style={{
          position: "absolute",
          width: size * columns,
          height: size * rows,
          left: -(frame % columns) * size,
          top: -Math.floor(frame / columns) * size,
        }}
      />
    </View>
  );
};

export default ItemSprite;
