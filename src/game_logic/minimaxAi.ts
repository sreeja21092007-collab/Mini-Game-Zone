import { type AIDifficulty, type BoardCell, type PlayerSymbol } from '../models/types';
import { checkWinner, getAvailableMoves, isBoardFull } from './ticTacToeLogic';

const AI_PLAYER: PlayerSymbol = 'O';
const HUMAN_PLAYER: PlayerSymbol = 'X';

function minimax(
  board: BoardCell[],
  depth: number,
  isMaximizing: boolean,
  alpha: number,
  beta: number
): number {
  const { winner } = checkWinner(board);
  if (winner === AI_PLAYER) return 10 - depth;
  if (winner === HUMAN_PLAYER) return depth - 10;
  if (isBoardFull(board)) return 0;

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] !== null) continue;
      board[i] = AI_PLAYER;
      const score = minimax(board, depth + 1, false, alpha, beta);
      board[i] = null;
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
      if (beta <= alpha) break;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== null) continue;
    board[i] = HUMAN_PLAYER;
    const score = minimax(board, depth + 1, true, alpha, beta);
    board[i] = null;
    bestScore = Math.min(bestScore, score);
    beta = Math.min(beta, bestScore);
    if (beta <= alpha) break;
  }
  return bestScore;
}

export function findBestMove(
  board: readonly BoardCell[],
  difficulty: AIDifficulty
): number {
  const available = getAvailableMoves(board);
  if (available.length === 0) return -1;

  // Easy AI plays naturally: takes obvious immediate wins, occasionally blocks, otherwise random
  if (difficulty === 'easy') {
    for (const move of available) {
      const copy = [...board];
      copy[move] = AI_PLAYER;
      if (checkWinner(copy).winner === AI_PLAYER) return move;
    }
    if (Math.random() < 0.45) {
      for (const move of available) {
        const copy = [...board];
        copy[move] = HUMAN_PLAYER;
        if (checkWinner(copy).winner === HUMAN_PLAYER) return move;
      }
    }
    return available[Math.floor(Math.random() * available.length)];
  }

  // Hard AI: unbeatable Minimax with alpha-beta pruning
  const workingBoard = [...board];
  let bestScore = -Infinity;
  let bestMove = available[0];

  for (const move of available) {
    workingBoard[move] = AI_PLAYER;
    const score = minimax(workingBoard, 0, false, -Infinity, Infinity);
    workingBoard[move] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}
