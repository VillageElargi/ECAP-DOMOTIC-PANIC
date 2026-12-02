import { StyleSheet, View } from "react-native";
import type { BoardState } from "../game/logic";
import Cell from "./cell";

type BoardProps = {
  board: BoardState;
  size: number;
  // Côté du plateau carré, calculé par le parent : aucune mesure ici, donc aucune boucle de mise en page.
  side: number;
  gap: number;
  onCellPress: (row: number, col: number) => void;
};

export default function Board({
  board,
  size,
  side,
  gap,
  onCellPress,
}: BoardProps) {
  const cellSize = Math.floor((side - gap * (size - 1)) / size);

  return (
    <View style={styles.container}>
      <View style={{ gap }}>
        {Array.from({ length: size }, (_, row) => (
          <View key={row} style={[styles.row, { gap }]}>
            {Array.from({ length: size }, (_, col) => {
              const index = row * size + col;

              return (
                <Cell
                  key={col}
                  isOn={board[index]}
                  pos={{ x: col, y: row }}
                  size={cellSize}
                  onPress={() => onCellPress(row, col)}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
  },
});
