export type BoardState = boolean[];

const CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export function createEmptyBoard(size: number): BoardState {
  return Array(size * size).fill(false);
}

export function toggleCell(
  board: BoardState,
  row: number,
  col: number,
  size: number,
): BoardState {
  const nextBoard = [...board];

  const positions = [
    [row, col], // La case cliquée
    [row - 1, col], // En haut
    [row + 1, col], // En bas
    [row, col - 1], // À gauche
    [row, col + 1], // À droite
  ];

  for (const [r, c] of positions) {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      const index = r * size + c;
      nextBoard[index] = !nextBoard[index];
    }
  }

  return nextBoard;
}

export function hasWon(board: BoardState, target: BoardState): boolean {
  return board.every((cell, index) => cell === target[index]);
}

// Vrai si une suite d'appuis mène de `from` à `to` (élimination de Gauss dans GF(2)).
export function isReachable(
  from: BoardState,
  to: BoardState,
  size: number,
): boolean {
  const cells = size * size;
  const empty = createEmptyBoard(size);

  // Une équation par case : la somme des appuis qui la touchent doit valoir sa différence.
  const effects = Array.from({ length: cells }, (_, press) =>
    toggleCell(empty, Math.floor(press / size), press % size, size),
  );
  const equations = Array.from({ length: cells }, (_, cell) => [
    ...effects.map((effect) => effect[cell]),
    from[cell] !== to[cell],
  ]);

  let pivot = 0;
  for (let col = 0; col < cells && pivot < cells; col++) {
    const found = equations.findIndex((eq, i) => i >= pivot && eq[col]);
    if (found === -1) continue;

    [equations[pivot], equations[found]] = [equations[found], equations[pivot]];
    const pivotEquation = equations[pivot];

    for (let i = 0; i < cells; i++) {
      if (i !== pivot && equations[i][col]) {
        equations[i] = equations[i].map((v, j) => v !== pivotEquation[j]);
      }
    }
    pivot++;
  }

  // Impossible seulement si une équation se réduit à 0 = 1.
  return equations.every((eq) => eq.slice(0, cells).some(Boolean) || !eq[cells]);
}

export function generateRandomCode() {
  const length = 4;
  const code = Array.from({ length }, () =>
    CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length)),
  ).join("");

  return code;
}
