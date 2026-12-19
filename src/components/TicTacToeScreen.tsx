import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  RotateCcw,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { findBestMove } from '../game_logic/minimaxAi';
import {
  checkWinner,
  createEmptyBoard,
  getNextPlayer,
  isBoardFull,
} from '../game_logic/ticTacToeLogic';
import {
  type AIDifficulty,
  type BoardCell,
  type PlayerSymbol,
  type TicTacToeMode,
  type TicTacToeStatus,
} from '../models/types';
import { soundService } from '../services/soundService';

interface TicTacToeScreenProps {
  defaultMode: TicTacToeMode;
  defaultDifficulty: AIDifficulty;
  onBackHome: () => void;
  onGameCompleted: (result: {
    winner: PlayerSymbol | null;
    mode: TicTacToeMode;
    difficulty: AIDifficulty;
  }) => void;
}

export function TicTacToeScreen({
  defaultMode,
  defaultDifficulty,
  onBackHome,
  onGameCompleted,
}: TicTacToeScreenProps) {
  const [mode, setMode] = useState<TicTacToeMode>(defaultMode);
  const [difficulty, setDifficulty] = useState<AIDifficulty>(defaultDifficulty);
  const [board, setBoard] = useState<BoardCell[]>(() => createEmptyBoard());
  const [currentPlayer, setCurrentPlayer] = useState<PlayerSymbol>('X');
  const [gameStatus, setGameStatus] = useState<TicTacToeStatus>('initial');
  const [winner, setWinner] = useState<PlayerSymbol | null>(null);
  const [winningLine, setWinningLine] = useState<readonly [number, number, number] | null>(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });

  const aiTimerRef = useRef<number | null>(null);
  const lockedRef = useRef(false);

  const clearAiTimer = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAiTimer();
  }, [clearAiTimer]);

  const resetBoard = useCallback(() => {
    clearAiTimer();
    lockedRef.current = false;
    setBoard(createEmptyBoard());
    setCurrentPlayer('X');
    setGameStatus('initial');
    setWinner(null);
    setWinningLine(null);
  }, [clearAiTimer]);

  const handleModeChange = (nextMode: TicTacToeMode) => {
    if (nextMode === mode) return;
    soundService.playTap();
    setMode(nextMode);
    setScores({ X: 0, O: 0, draws: 0 });
    resetBoard();
  };

  const handleDifficultyChange = (nextDifficulty: AIDifficulty) => {
    if (nextDifficulty === difficulty) return;
    soundService.playTap();
    setDifficulty(nextDifficulty);
    resetBoard();
  };

  const handleResetScores = () => {
    soundService.playTap();
    setScores({ X: 0, O: 0, draws: 0 });
    resetBoard();
  };

  const commitMove = useCallback(
    (index: number, player: PlayerSymbol, sourceBoard: BoardCell[]) => {
      const nextBoard = [...sourceBoard];
      nextBoard[index] = player;
      setBoard(nextBoard);

      if (player === 'X') {
        soundService.playMoveX();
      } else {
        soundService.playMoveO();
      }

      const check = checkWinner(nextBoard);
      if (check.winner) {
        setWinner(check.winner);
        setWinningLine(check.line);
        setGameStatus('won');
        setScores((prev) => ({ ...prev, [check.winner!]: prev[check.winner!] + 1 }));
        soundService.playWin();
        lockedRef.current = false;
        onGameCompleted({ winner: check.winner, mode, difficulty });
        return { finished: true, nextBoard };
      }

      if (isBoardFull(nextBoard)) {
        setWinner(null);
        setWinningLine(null);
        setGameStatus('draw');
        setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
        soundService.playDraw();
        lockedRef.current = false;
        onGameCompleted({ winner: null, mode, difficulty });
        return { finished: true, nextBoard };
      }

      const nextPlayer = getNextPlayer(player);
      setCurrentPlayer(nextPlayer);
      if (mode === 'pvc' && nextPlayer === 'O') {
        setGameStatus('computer_turn');
      } else {
        setGameStatus(nextPlayer === 'X' ? 'player_x_turn' : 'player_o_turn');
      }
      return { finished: false, nextBoard };
    },
    [difficulty, mode, onGameCompleted]
  );

  const handleCellClick = (index: number) => {
    if (
      lockedRef.current ||
      gameStatus === 'won' ||
      gameStatus === 'draw' ||
      gameStatus === 'computer_turn' ||
      board[index] !== null
    ) {
      return;
    }

    lockedRef.current = true;
    const { finished, nextBoard } = commitMove(index, currentPlayer, board);

    if (!finished && mode === 'pvc') {
      aiTimerRef.current = window.setTimeout(() => {
        const aiMove = findBestMove(nextBoard, difficulty);
        if (aiMove >= 0) {
          commitMove(aiMove, 'O', nextBoard);
        }
        lockedRef.current = false;
        aiTimerRef.current = null;
      }, 450);
    } else {
      lockedRef.current = false;
    }
  };

  const statusText = (() => {
    if (gameStatus === 'won') {
      if (mode === 'pvc') {
        return winner === 'X' ? 'You win! Player X victory' : 'Computer wins!';
      }
      return `Player ${winner} wins!`;
    }
    if (gameStatus === 'draw') return "It's a draw!";
    if (gameStatus === 'computer_turn') return 'Computer is thinking...';
    if (currentPlayer === 'X') return "Player X's turn";
    return mode === 'pvc' ? "Computer's turn (O)" : "Player O's turn";
  })();

  const isGameOver = gameStatus === 'won' || gameStatus === 'draw';

  return (
    <main className="mx-auto max-w-4xl px-5 py-7 sm:px-8 sm:py-10 animate-fade-up">
      {/* Top Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/8 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <h1 className="font-display text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF]">
          Tic Tac Toe
        </h1>

        <button
          type="button"
          onClick={resetBoard}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/8 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Restart</span>
        </button>
      </div>

      {/* Mode & Difficulty Controls */}
      <section className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 sm:flex-row dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
        <div className="flex w-full items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 sm:w-auto dark:bg-[#141426]">
          <button
            type="button"
            onClick={() => handleModeChange('pvc')}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:flex-initial whitespace-nowrap shrink-0 ${
              mode === 'pvc'
                ? 'bg-[#6558D3] text-white shadow-sm'
                : 'text-[#24243E]/70 hover:text-[#24243E] dark:text-[#F4F3FF]/70 dark:hover:text-[#F4F3FF]'
            }`}
          >
            <Bot className="h-4 w-4" aria-hidden="true" />
            <span>vs Computer</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('pvp')}
            className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all sm:flex-initial whitespace-nowrap shrink-0 ${
              mode === 'pvp'
                ? 'bg-[#6558D3] text-white shadow-sm'
                : 'text-[#24243E]/70 hover:text-[#24243E] dark:text-[#F4F3FF]/70 dark:hover:text-[#F4F3FF]'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>2 Players</span>
          </button>
        </div>

        {mode === 'pvc' ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              AI Difficulty
            </span>
            <div className="flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
              <button
                type="button"
                onClick={() => handleDifficultyChange('easy')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  difficulty === 'easy'
                    ? 'bg-white text-[#35B87F] shadow-sm dark:bg-[#2A2A48] dark:text-[#6EE0AC]'
                    : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65 dark:hover:text-[#F4F3FF]'
                }`}
              >
                Easy
              </button>
              <button
                type="button"
                onClick={() => handleDifficultyChange('hard')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  difficulty === 'hard'
                    ? 'bg-white text-[#F05A72] shadow-sm dark:bg-[#2A2A48] dark:text-[#FF8599]'
                    : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65 dark:hover:text-[#F4F3FF]'
                }`}
              >
                Hard (Minimax)
              </button>
            </div>
          </div>
        ) : (
          <span className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
            Pass &amp; play · Player X starts first
          </span>
        )}
      </section>

      {/* Scoreboard & Player Indicators */}
      <section className="mt-6 grid grid-cols-3 gap-3 sm:gap-4" aria-label="Scoreboard">
        <div
          className={`rounded-2xl bg-white p-4 text-center transition-all shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none ${
            !isGameOver && currentPlayer === 'X'
              ? 'ring-2 ring-[#6558D3]'
              : 'dark:ring-1 dark:ring-white/8'
          }`}
        >
          <p className="text-xs font-semibold text-[#6558D3] dark:text-[#A99FFF]">
            Player X
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF] sm:text-3xl tabular-nums">
            {scores.X}
          </p>
        </div>

        <div className="rounded-2xl bg-white p-4 text-center shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <p className="text-xs font-semibold text-[#24243E]/60 dark:text-[#F4F3FF]/60">
            Draws
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF] sm:text-3xl tabular-nums">
            {scores.draws}
          </p>
        </div>

        <div
          className={`rounded-2xl bg-white p-4 text-center transition-all shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none ${
            !isGameOver && currentPlayer === 'O'
              ? 'ring-2 ring-[#FFB84D]'
              : 'dark:ring-1 dark:ring-white/8'
          }`}
        >
          <p className="text-xs font-semibold text-[#D98E1F] dark:text-[#FFB84D]">
            {mode === 'pvc' ? 'Computer O' : 'Player O'}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF] sm:text-3xl tabular-nums">
            {scores.O}
          </p>
        </div>
      </section>

      {/* Turn / Winner Status Strip */}
      <div
        role="status"
        aria-live="polite"
        className={`mt-5 flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition-colors ${
          gameStatus === 'won'
            ? winner === 'X' || mode === 'pvp'
              ? 'bg-[#35B87F]/15 text-[#1F7F55] dark:bg-[#35B87F]/20 dark:text-[#6EE0AC]'
              : 'bg-[#F05A72]/15 text-[#B52F48] dark:bg-[#F05A72]/20 dark:text-[#FF8EA1]'
            : gameStatus === 'draw'
            ? 'bg-[#FFB84D]/20 text-[#996008] dark:bg-[#FFB84D]/20 dark:text-[#FFD285]'
            : 'bg-white text-[#24243E] shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:shadow-none dark:ring-1 dark:ring-white/8'
        }`}
      >
        {gameStatus === 'won' && <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span>{statusText}</span>
      </div>

      {/* 3x3 Interactive Game Board */}
      <div className="mx-auto mt-6 max-w-sm sm:max-w-[400px]">
        <div
          className="grid grid-cols-3 gap-3 rounded-3xl bg-white p-4 shadow-md shadow-[#24243E]/8 sm:gap-3.5 sm:p-5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/10"
          role="grid"
          aria-label="Tic Tac Toe board"
        >
          {board.map((cell, idx) => {
            const isWinningCell = winningLine?.includes(idx) ?? false;
            const disabled =
              cell !== null ||
              gameStatus === 'won' ||
              gameStatus === 'draw' ||
              gameStatus === 'computer_turn';
            return (
              <button
                key={idx}
                type="button"
                role="gridcell"
                onClick={() => handleCellClick(idx)}
                disabled={disabled}
                aria-label={
                  cell
                    ? `Cell ${idx + 1}, occupied by ${cell}`
                    : `Cell ${idx + 1}, empty`
                }
                className={`relative flex aspect-square items-center justify-center rounded-2xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6558D3] ${
                  isWinningCell
                    ? 'bg-[#35B87F]/20 ring-2 ring-[#35B87F] animate-win-bounce dark:bg-[#35B87F]/25'
                    : cell === null && !isGameOver && gameStatus !== 'computer_turn'
                    ? 'bg-[#F5F4FF] hover:bg-[#6558D3]/10 active:scale-[0.95] cursor-pointer dark:bg-[#141426] dark:hover:bg-[#6558D3]/20'
                    : 'bg-[#F5F4FF] dark:bg-[#141426]'
                }`}
              >
                {cell === 'X' && (
                  <svg
                    viewBox="0 0 64 64"
                    className="h-14 w-14 sm:h-16 sm:w-16 animate-pop-in"
                    aria-hidden="true"
                  >
                    <path
                      d="M16 16 L48 48 M48 16 L16 48"
                      fill="none"
                      stroke={isWinningCell ? '#259B69' : '#6558D3'}
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
                {cell === 'O' && (
                  <svg
                    viewBox="0 0 64 64"
                    className="h-14 w-14 sm:h-16 sm:w-16 animate-pop-in"
                    aria-hidden="true"
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="18"
                      fill="none"
                      stroke={isWinningCell ? '#259B69' : '#FFB84D'}
                      strokeWidth="10"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={resetBoard}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6558D3] px-6 text-sm font-semibold text-white transition-all hover:bg-[#5246BC] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6558D3]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{isGameOver ? 'Play Again' : 'Restart Board'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetScores}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-medium text-[#24243E]/80 shadow-sm transition-colors hover:text-[#F05A72] dark:bg-[#1F1F36] dark:text-[#F4F3FF]/80 dark:hover:text-[#FF8599] whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Reset Scores</span>
          </button>
        </div>
      </div>
    </main>
  );
}
