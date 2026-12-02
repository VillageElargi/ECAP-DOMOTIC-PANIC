import { ITEMS_IMAGES, ITEMS_SPRITES } from "@/data/images";
import { Asset } from "expo-asset";

export async function preloadImages() {
  const images = [
    ...Object.values(ITEMS_IMAGES),
    ...Object.values(ITEMS_SPRITES).map((sprite) => sprite.source),
  ].filter(Boolean);

  await Asset.loadAsync(images);
}
