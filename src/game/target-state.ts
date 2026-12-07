import { type BoardState } from "./logic";

// But du jeu : tout allumer. Certains objets s'affichent inversés (allumé = fermé),
// voir INVERTED_ITEMS dans components/cell-icon.tsx.
export function createTarget(size: number): BoardState {
  return Array(size * size).fill(true);
}
