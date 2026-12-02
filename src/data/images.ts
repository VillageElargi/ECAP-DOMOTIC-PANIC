export const ITEMS_IMAGES: Record<string, number> = {
  velux_on: require("@/assets/items/velux_on.png"),
  velux_off: require("@/assets/items/velux_off.png"),
  velux_blinder_on: require("@/assets/items/velux_blinder_on.png"),
  velux_blinder_off: require("@/assets/items/velux_blinder_off.png"),
  projection_on: require("@/assets/items/projection_on.png"),
  projection_off: require("@/assets/items/projection_off.png"),
  shutters_on: require("@/assets/items/shutters_on.png"),
  shutters_off: require("@/assets/items/shutters_off.png"),
};

// Planches générées depuis un GIF (scripts/gif-to-sprite.js), jouées en avant ou en arrière.
export const ITEMS_SPRITES: Record<
  string,
  { source: number; frames: number; columns: number; frameMs: number }
> = {
  blinder: {
    source: require("@/assets/items/blinder_sprite.png"),
    frames: 16,
    columns: 4,
    frameMs: 40,
  },
  // ESSAI : variantes de PERGOLA_ANIM_CLOSE (BOLD et FOND), placées sur la rangée des stores.
  blinder_bold: {
    source: require("@/assets/items/pergola_bold_sprite.png"),
    frames: 16,
    columns: 4,
    frameMs: 40,
  },
  blinder_fond: {
    source: require("@/assets/items/pergola_fond_sprite.png"),
    frames: 16,
    columns: 4,
    frameMs: 40,
  },
};
