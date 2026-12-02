import { type BoardState } from "./logic";

// Cases qui doivent être allumées pour gagner [ligne, colonne], toutes les autres éteintes.
// VALEUR FICTIVE, à remplacer. Sur un plateau 4×4, tous les états ne sont pas atteignables
// depuis l'état initial : en développement, l'app avertit si la cible ne l'est pas.
const TARGET_CELLS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [1, 3],
  [2, 0],
  [2, 3],
  [3, 1],
  [3, 2],
  [3, 3],
];

export function createTarget(size: number): BoardState {
  const board: BoardState = Array(size * size).fill(false);

  for (const [row, col] of TARGET_CELLS) {
    board[row * size + col] = true;
  }

  return board;
}
