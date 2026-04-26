import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  StyleSheet,
  Image,
} from 'react-native';

type Cell = {
  row: number;
  col: number;
  isBomb: boolean;
  adjacent: number;
  id: string;
};

type Board = Cell[][];

const NEIGHBOR_OFFSETS: [number, number][] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const bombImage = require('../../assets/bomb.png');

function generateBoard(rows: number, cols: number, bombCount: number): Board {
  const safeRows = Math.max(1, rows);
  const safeCols = Math.max(1, cols);
  const totalCells = safeRows * safeCols;

  const safeBombCount = Math.min(Math.max(0, bombCount), totalCells);

  const board: Board = [];
  for (let r = 0; r < safeRows; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < safeCols; c++) {
      row.push({
        row: r,
        col: c,
        isBomb: false,
        adjacent: 0,
        id: `${r}-${c}`,
      });
    }
    board.push(row);
  }

  let placed = 0;
  while (placed < safeBombCount) {
    const index = Math.floor(Math.random() * totalCells);
    const r = Math.floor(index / safeCols);
    const c = index % safeCols;

    if (!board[r][c].isBomb) {
      board[r][c].isBomb = true;
      placed++;
    }
  }

  for (let r = 0; r < safeRows; r++) {
    for (let c = 0; c < safeCols; c++) {
      const cell = board[r][c];
      if (cell.isBomb) continue;

      let count = 0;
      for (const [dr, dc] of NEIGHBOR_OFFSETS) {
        const nr = r + dr;
        const nc = c + dc;
        const inBounds =
          nr >= 0 && nr < safeRows && nc >= 0 && nc < safeCols;
        if (inBounds && board[nr][nc].isBomb) {
          count++;
        }
      }
      cell.adjacent = count;
    }
  }

  return board;
}

export default function HomeScreen() {
  const [rowsInput, setRowsInput] = useState('8');
  const [colsInput, setColsInput] = useState('8');
  const [bombsInput, setBombsInput] = useState('10');
  const [board, setBoard] = useState<Board>([]);

  function handleGenerateBoard() {
    const r = parseInt(rowsInput, 10);
    const c = parseInt(colsInput, 10);
    const b = parseInt(bombsInput, 10);

    const safeRows = !Number.isNaN(r) && r > 0 ? r : 8;
    const safeCols = !Number.isNaN(c) && c > 0 ? c : 8;
    const safeBombs = !Number.isNaN(b) && b >= 0 ? b : 10;

    const newBoard = generateBoard(safeRows, safeCols, safeBombs);
    setBoard(newBoard);
  }

  useEffect(() => {
    handleGenerateBoard();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Simple Minesweeper Board</Text>

      <View style={styles.controlsRow}>
        <View style={styles.controlGroup}>
          <Text>Rows</Text>
          <TextInput
            style={styles.input}
            value={rowsInput}
            onChangeText={setRowsInput}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.controlGroup}>
          <Text>Cols</Text>
          <TextInput
            style={styles.input}
            value={colsInput}
            onChangeText={setColsInput}
            keyboardType="numeric"
          />
        </View>

        <View style={styles.controlGroup}>
          <Text>Bombs</Text>
          <TextInput
            style={styles.input}
            value={bombsInput}
            onChangeText={setBombsInput}
            keyboardType="numeric"
          />
        </View>
      </View>

      <Button title="Generate Board" onPress={handleGenerateBoard} />

      <Text style={styles.infoText}>
        Tap "Generate Board" to randomize bombs and numbers.
      </Text>

      <ScrollView contentContainerStyle={styles.boardContainer}>
        {board.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={styles.row}>
            {row.map((cell) => (
              <View
                key={cell.id}
                style={[styles.cell, cell.isBomb && styles.bombCell]}
              >
                {cell.isBomb ? (
                  <Image
                    source={bombImage}
                    style={styles.bombIcon}
                    resizeMode="contain"
                  />
                ) : (
                  <Text style={styles.cellText}>
                    {cell.adjacent > 0 ? cell.adjacent : ''}
                  </Text>
                )}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const CELL_SIZE = 30;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fafafa',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  controlGroup: {
    flex: 1,
    marginHorizontal: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#888',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    marginTop: 2,
    height: 32,
  },
  infoText: {
    marginTop: 8,
    marginBottom: 8,
    textAlign: 'center',
    color: '#555',
  },
  boardContainer: {
    marginTop: 8,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderWidth: 1,
    borderColor: '#999',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0e0e0',
  },
  bombCell: {
    backgroundColor: 'hsl(0, 0%, 98%)', 
  },
  cellText: {
    fontWeight: '600',
  },
  bombIcon: {
    width: 22,
    height: 22,
  },
});