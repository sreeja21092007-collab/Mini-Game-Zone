import { type BoardCell, type PlayerSymbol } from '../models/types';

export const WINNING_COMBINATIONS: ReadonlyArray<readonly [number, number, number]> = [
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6],
];

export interface WinCheckResult {
  winner: PlayerSymbol | null;
  line: readonly [number, number, number] | null;
}

export function createEmptyBoard(): BoardCell[] {
  return Array<BoardCell>(9).fill(null);
}

export function checkWinner(board: readonly BoardCell[]): WinCheckResult {
  for (const combo of WINNING_COMBINATIONS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: combo };
    }
  }
  return { winner: null, line: null };
}

export function isBoardFull(board: readonly BoardCell[]): boolean {
  return board.every((cell) => cell !== null);
}

export function getAvailableMoves(board: readonly BoardCell[]): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

export function getNextPlayer(current: PlayerSymbol): PlayerSymbol {
  return current === 'X' ? 'O' : 'X';
}
