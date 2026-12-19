import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  SCORE_PER_FOOD,
  SNAKE_GRID_SIZE,
  SPEED_MS_BY_DIFFICULTY,
  checkSelfCollision,
  checkWallCollision,
  createInitialSnake,
  generateFoodPosition,
  getNextHeadPosition,
  isOppositeDirection,
} from '../game_logic/snakeGameLogic';
import {
  SNAKE_PALETTES,
  type GridPosition,
  type SnakeDifficulty,
  type SnakeDirection,
  type SnakePaletteId,
  type SnakeStatus,
} from '../models/types';
import { soundService } from '../services/soundService';

interface SnakeGameScreenProps {
  highScore: number;
  isDarkTheme: boolean;
  defaultDifficulty: SnakeDifficulty;
  defaultPalette: SnakePaletteId;
  onPaletteChange: (palette: SnakePaletteId) => void;
  onBackHome: () => void;
  onGameCompleted: (result: {
    score: number;
    difficulty: SnakeDifficulty;
    length: number;
  }) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function SnakeGameScreen({
  highScore,
  isDarkTheme,
  defaultDifficulty,
  defaultPalette,
  onPaletteChange,
  onBackHome,
  onGameCompleted,
}: SnakeGameScreenProps) {
  const [difficulty, setDifficulty] = useState<SnakeDifficulty>(defaultDifficulty);
  const [paletteId, setPaletteId] = useState<SnakePaletteId>(defaultPalette);
  const [status, setStatus] = useState<SnakeStatus>('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(highScore);
  const [snakeLength, setSnakeLength] = useState(3);
  const [isNewRecord, setIsNewRecord] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snakeRef = useRef<GridPosition[]>(createInitialSnake());
  const foodRef = useRef<GridPosition>(generateFoodPosition(snakeRef.current));
  const directionRef = useRef<SnakeDirection>('RIGHT');
  const directionQueueRef = useRef<SnakeDirection[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const scoreRef = useRef(0);
  const statusRef = useRef<SnakeStatus>('ready');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const recordedRef = useRef(false);

  useEffect(() => {
    setBestScore((prev) => Math.max(prev, highScore));
  }, [highScore]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const cell = size / SNAKE_GRID_SIZE;
    const palette = SNAKE_PALETTES[paletteId];

    // Checkerboard arena
    const tileLight = isDarkTheme ? '#1A1A30' : '#EFEDFF';
    const tileDark = isDarkTheme ? '#21213B' : '#E6E3FC';
    for (let y = 0; y < SNAKE_GRID_SIZE; y++) {
      for (let x = 0; x < SNAKE_GRID_SIZE; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? tileLight : tileDark;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // Draw food (glossy apple with golden leaf)
    const food = foodRef.current;
    const fx = food.x * cell + cell / 2;
    const fy = food.y * cell + cell / 2;
    const fr = cell * 0.38;

    ctx.save();
    ctx.fillStyle = palette.food;
    ctx.beginPath();
    ctx.arc(fx, fy + cell * 0.04, fr, 0, Math.PI * 2);
    ctx.fill();

    // Specular highlight
    ctx.fillStyle = palette.foodHighlight;
    ctx.beginPath();
    ctx.arc(fx - fr * 0.3, fy - fr * 0.22, fr * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Leaf
    ctx.fillStyle = '#35B87F';
    ctx.beginPath();
    ctx.ellipse(fx + fr * 0.25, fy - fr * 0.78, fr * 0.34, fr * 0.17, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Draw snake body from tail to head
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i];
      const isHead = i === 0;
      const pad = isHead ? cell * 0.06 : cell * 0.1;
      const segSize = cell - pad * 2;
      const sx = seg.x * cell + pad;
      const sy = seg.y * cell + pad;

      ctx.fillStyle = isHead ? palette.head : i % 2 === 0 ? palette.body : palette.bodyAlt;
      drawRoundedRect(ctx, sx, sy, segSize, segSize, isHead ? cell * 0.34 : cell * 0.26);
      ctx.fill();

      if (isHead) {
        const dir = directionRef.current;
        let eye1: [number, number] = [0, 0];
        let eye2: [number, number] = [0, 0];
        const centerX = seg.x * cell + cell / 2;
        const centerY = seg.y * cell + cell / 2;
        const forward = cell * 0.18;
        const side = cell * 0.18;

        if (dir === 'RIGHT') {
          eye1 = [centerX + forward, centerY - side];
          eye2 = [centerX + forward, centerY + side];
        } else if (dir === 'LEFT') {
          eye1 = [centerX - forward, centerY - side];
          eye2 = [centerX - forward, centerY + side];
        } else if (dir === 'UP') {
          eye1 = [centerX - side, centerY - forward];
          eye2 = [centerX + side, centerY - forward];
        } else {
          eye1 = [centerX - side, centerY + forward];
          eye2 = [centerX + side, centerY + forward];
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(eye1[0], eye1[1], cell * 0.11, 0, Math.PI * 2);
        ctx.arc(eye2[0], eye2[1], cell * 0.11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#141426';
        ctx.beginPath();
        ctx.arc(eye1[0], eye1[1], cell * 0.055, 0, Math.PI * 2);
        ctx.arc(eye2[0], eye2[1], cell * 0.055, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw eat burst particles
    const aliveParticles: Particle[] = [];
    for (const p of particlesRef.current) {
      if (p.life <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, cell * 0.12 * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.12;
      if (p.life > 0) aliveParticles.push(p);
    }
    particlesRef.current = aliveParticles;
  }, [isDarkTheme, paletteId]);

  // Initial & reactive redraw when paused/ready/theme/palette changes
  useEffect(() => {
    drawFrame();
  }, [drawFrame, status]);

  const queueDirection = useCallback((nextDir: SnakeDirection) => {
    const queue = directionQueueRef.current;
    const lastPlanned = queue.length > 0 ? queue[queue.length - 1] : directionRef.current;

    if (nextDir === lastPlanned || isOppositeDirection(lastPlanned, nextDir)) {
      return;
    }

    if (queue.length < 2) {
      queue.push(nextDir);
    }

    if (statusRef.current === 'ready') {
      setStatus('running');
    }
  }, []);

  const resetGame = useCallback(
    (autoStart = false) => {
      const freshSnake = createInitialSnake();
      snakeRef.current = freshSnake;
      foodRef.current = generateFoodPosition(freshSnake);
      directionRef.current = 'RIGHT';
      directionQueueRef.current = [];
      particlesRef.current = [];
      scoreRef.current = 0;
      recordedRef.current = false;

      setScore(0);
      setSnakeLength(freshSnake.length);
      setIsNewRecord(false);
      setStatus(autoStart ? 'running' : 'ready');
    },
    []
  );

  // Main game tick loop (properly cleaned up on pause, game over, difficulty change, and unmount)
  useEffect(() => {
    if (status !== 'running') return;

    const tickMs = SPEED_MS_BY_DIFFICULTY[difficulty];
    const timer = window.setInterval(() => {
      const queue = directionQueueRef.current;
      if (queue.length > 0) {
        const nextDir = queue.shift()!;
        if (!isOppositeDirection(directionRef.current, nextDir)) {
          directionRef.current = nextDir;
        }
      }

      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      const nextHead = getNextHeadPosition(head, directionRef.current);

      const eatsFood =
        nextHead.x === foodRef.current.x && nextHead.y === foodRef.current.y;
      const bodyToCheck = eatsFood ? currentSnake : currentSnake.slice(0, -1);

      if (checkWallCollision(nextHead) || checkSelfCollision(nextHead, bodyToCheck)) {
        soundService.playGameOver();
        setStatus('game_over');

        if (!recordedRef.current) {
          recordedRef.current = true;
          const finalScore = scoreRef.current;
          if (finalScore > highScore) {
            setIsNewRecord(true);
            setBestScore(finalScore);
          }
          onGameCompleted({
            score: finalScore,
            difficulty,
            length: currentSnake.length,
          });
        }
        return;
      }

      const nextSnake = [nextHead, ...currentSnake];
      if (eatsFood) {
        soundService.playEat();
        const gained = SCORE_PER_FOOD[difficulty];
        scoreRef.current += gained;
        setScore(scoreRef.current);
        setSnakeLength(nextSnake.length);
        if (scoreRef.current > bestScore) {
          setBestScore(scoreRef.current);
        }

        // Spawn burst particles at eaten food cell
        const canvas = canvasRef.current;
        if (canvas) {
          const cell = canvas.width / SNAKE_GRID_SIZE;
          const cx = foodRef.current.x * cell + cell / 2;
          const cy = foodRef.current.y * cell + cell / 2;
          const color = SNAKE_PALETTES[paletteId].food;
          for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            particlesRef.current.push({
              x: cx,
              y: cy,
              vx: Math.cos(angle) * 3.2,
              vy: Math.sin(angle) * 3.2,
              life: 1,
              color,
            });
          }
        }

        foodRef.current = generateFoodPosition(nextSnake);
      } else {
        nextSnake.pop();
      }

      snakeRef.current = nextSnake;
      drawFrame();
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [bestScore, difficulty, drawFrame, highScore, onGameCompleted, paletteId, status]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)
      ) {
        event.preventDefault();
      }

      if (key === ' ') {
        if (statusRef.current === 'running') {
          soundService.playTap();
          setStatus('paused');
        } else if (statusRef.current === 'paused') {
          soundService.playTap();
          setStatus('running');
        } else if (statusRef.current === 'ready') {
          soundService.playTap();
          setStatus('running');
        } else if (statusRef.current === 'game_over') {
          soundService.playTap();
          resetGame(true);
        }
        return;
      }

      if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        queueDirection('UP');
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        queueDirection('DOWN');
      } else if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        queueDirection('LEFT');
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        queueDirection('RIGHT');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [queueDirection, resetGame]);

  // Touch swipe controls
  const handleTouchStart = (event: TouchEvent<HTMLCanvasElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const minSwipe = 24;
    if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      queueDirection(dx > 0 ? 'RIGHT' : 'LEFT');
    } else {
      queueDirection(dy > 0 ? 'DOWN' : 'UP');
    }
  };

  const togglePause = () => {
    soundService.playTap();
    if (status === 'running') {
      setStatus('paused');
    } else if (status === 'paused' || status === 'ready') {
      setStatus('running');
    }
  };

  const handleDifficultyChange = (nextDifficulty: SnakeDifficulty) => {
    if (nextDifficulty === difficulty) return;
    soundService.playTap();
    setDifficulty(nextDifficulty);
    resetGame(false);
  };

  const handlePaletteSelect = (nextPalette: SnakePaletteId) => {
    soundService.playTap();
    setPaletteId(nextPalette);
    onPaletteChange(nextPalette);
  };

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
          Snake Game
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePause}
            disabled={status === 'game_over'}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/8 disabled:opacity-45 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
          >
            {status === 'running' ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{status === 'paused' ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundService.playTap();
              resetGame(false);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/8 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Board + Controls / Stats */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-start">
        {/* Game Arena Card */}
        <div className="rounded-3xl bg-white p-4 shadow-md shadow-[#24243E]/8 sm:p-5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/10">
          {/* Compact Score HUD */}
          <div className="mb-3.5 flex items-center justify-between gap-4 px-1">
            <div>
              <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Score</p>
              <p className="font-mono text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF] tabular-nums">
                {score}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Length</p>
              <p className="font-mono text-2xl font-bold text-[#35B87F] tabular-nums">
                {snakeLength}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">High Score</p>
              <p className="font-mono text-2xl font-bold text-[#D98E1F] dark:text-[#FFB84D] tabular-nums">
                {bestScore}
              </p>
            </div>
          </div>

          {/* Canvas Container */}
          <div className="relative mx-auto aspect-square w-full max-w-[468px] overflow-hidden rounded-2xl ring-1 ring-[#24243E]/10 dark:ring-white/10">
            <canvas
              ref={canvasRef}
              width={540}
              height={540}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="block h-full w-full touch-none"
              aria-label="Snake game board"
            />

            {/* Ready Overlay */}
            {status === 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#24243E]/45 p-6 text-center backdrop-blur-[2px]">
                <h2 className="font-display text-3xl font-bold text-white">
                  Ready to play
                </h2>
                <p className="mt-2 max-w-xs text-sm text-white/85">
                  Use arrow keys, WASD, swipe gestures, or the directional pad.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playTap();
                    setStatus('running');
                  }}
                  className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-[#35B87F] px-7 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#2A9D6B] active:scale-[0.98]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Start Game</span>
                </button>
              </div>
            )}

            {/* Paused Overlay */}
            {status === 'paused' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#24243E]/55 p-6 text-center backdrop-blur-[2px]">
                <h2 className="font-display text-3xl font-bold text-white">
                  Game Paused
                </h2>
                <p className="mt-2 text-sm text-white/80">
                  Press Space or tap Resume to continue.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playTap();
                    setStatus('running');
                  }}
                  className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-[#6558D3] px-7 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#5246BC] active:scale-[0.98]"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>Resume</span>
                </button>
              </div>
            )}

            {/* Game Over Overlay */}
            {status === 'game_over' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#24243E]/78 p-6 text-center backdrop-blur-xs">
                <Trophy className="h-10 w-10 text-[#FFB84D]" aria-hidden="true" />
                <h2 className="mt-3 font-display text-3xl font-bold text-white">
                  Game Over
                </h2>
                <p className="mt-1 text-sm font-medium text-[#FFB84D]">
                  {isNewRecord ? 'New high score achieved!' : 'Better luck next run'}
                </p>

                <div className="mt-5 grid w-full max-w-xs grid-cols-2 gap-3 rounded-2xl bg-white/10 p-4 text-white">
                  <div>
                    <p className="text-xs text-white/70">Final Score</p>
                    <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                      {score}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-white/70">Best Score</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-[#FFB84D] tabular-nums">
                      {bestScore}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playTap();
                      resetGame(true);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#35B87F] px-6 text-sm font-semibold text-white transition-all hover:bg-[#2A9D6B] active:scale-[0.98]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Play Again</span>
                  </button>
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/25"
                  >
                    <span>Home</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings + Touch D-Pad */}
        <aside className="flex flex-col gap-5">
          {/* Speed Difficulty */}
          <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <h2 className="text-xs font-semibold text-[#24243E]/65 dark:text-[#F4F3FF]/65">
              Difficulty Speed
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => handleDifficultyChange(level)}
                  className={`rounded-lg py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    difficulty === level
                      ? 'bg-white text-[#6558D3] shadow-sm dark:bg-[#2A2A48] dark:text-[#C5BFFF]'
                      : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65 dark:hover:text-[#F4F3FF]'
                  }`}
                >
                  {level === 'easy' ? 'Easy' : level === 'medium' ? 'Medium' : 'Hard'}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60 tabular-nums">
              +{SCORE_PER_FOOD[difficulty]} pts per apple
            </p>
          </div>

          {/* Snake & Food Palette */}
          <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <h2 className="text-xs font-semibold text-[#24243E]/65 dark:text-[#F4F3FF]/65">
              Snake Theme
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(Object.keys(SNAKE_PALETTES) as SnakePaletteId[]).map((id) => {
                const pal = SNAKE_PALETTES[id];
                const active = paletteId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handlePaletteSelect(id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#6558D3]/10 text-[#6558D3] ring-1 ring-[#6558D3] dark:bg-[#6558D3]/25 dark:text-[#C5BFFF]'
                        : 'bg-[#F5F4FF] text-[#24243E]/75 hover:bg-[#6558D3]/8 dark:bg-[#141426] dark:text-[#F4F3FF]/75'
                    }`}
                  >
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: pal.body }}
                      />
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: pal.food }}
                      />
                    </span>
                    <span>{pal.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direction Controls Pad */}
          <div className="rounded-2xl bg-white p-5 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <h2 className="mb-3 text-center text-xs font-semibold text-[#24243E]/65 dark:text-[#F4F3FF]/65">
              Direction Controls
            </h2>
            <div className="mx-auto grid w-44 grid-cols-3 gap-2">
              <div />
              <button
                type="button"
                onClick={() => queueDirection('UP')}
                aria-label="Move up"
                className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F5F4FF] text-[#24243E] shadow-xs transition-all hover:bg-[#6558D3] hover:text-white active:scale-95 dark:bg-[#141426] dark:text-[#F4F3FF] dark:hover:bg-[#6558D3]"
              >
                <ArrowUp className="h-5 w-5" aria-hidden="true" />
              </button>
              <div />

              <button
                type="button"
                onClick={() => queueDirection('LEFT')}
                aria-label="Move left"
                className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F5F4FF] text-[#24243E] shadow-xs transition-all hover:bg-[#6558D3] hover:text-white active:scale-95 dark:bg-[#141426] dark:text-[#F4F3FF] dark:hover:bg-[#6558D3]"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('DOWN')}
                aria-label="Move down"
                className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F5F4FF] text-[#24243E] shadow-xs transition-all hover:bg-[#6558D3] hover:text-white active:scale-95 dark:bg-[#141426] dark:text-[#F4F3FF] dark:hover:bg-[#6558D3]"
              >
                <ArrowDown className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => queueDirection('RIGHT')}
                aria-label="Move right"
                className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#F5F4FF] text-[#24243E] shadow-xs transition-all hover:bg-[#6558D3] hover:text-white active:scale-95 dark:bg-[#141426] dark:text-[#F4F3FF] dark:hover:bg-[#6558D3]"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-[#24243E]/55 dark:text-[#F4F3FF]/55">
              Or swipe directly on the board
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
