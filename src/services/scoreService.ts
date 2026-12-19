import {
  type AppSettings,
  type GameHistoryEntry,
  type GameStats,
} from '../models/types';

const STATS_STORAGE_KEY = 'mini_game_hub_stats_v1';
const SETTINGS_STORAGE_KEY = 'mini_game_hub_settings_v1';
const MAX_HISTORY_ITEMS = 40;

export const DEFAULT_STATS: GameStats = {
  totalGamesPlayed: 0,
  totalWins: 0,
  totalDraws: 0,
  ticTacToeWins: 0,
  ticTacToeXWins: 0,
  ticTacToeOWins: 0,
  ticTacToeDraws: 0,
  snakeHighScore: 0,
  snakeLastScore: 0,
  bestOverallScore: 0,
  history: [],
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  soundEnabled: true,
  defaultTttMode: 'pvc',
  defaultTttDifficulty: 'hard',
  defaultSnakeDifficulty: 'medium',
  snakePalette: 'emerald',
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

export function loadStats(): GameStats {
  try {
    const parsed = safeParse<GameStats>(
      window.localStorage.getItem(STATS_STORAGE_KEY),
      DEFAULT_STATS
    );
    return {
      ...parsed,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: GameStats): void {
  try {
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function loadSettings(): AppSettings {
  try {
    return safeParse<AppSettings>(
      window.localStorage.getItem(SETTINGS_STORAGE_KEY),
      DEFAULT_SETTINGS
    );
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function recordTicTacToeResult(
  prev: GameStats,
  params: {
    winner: 'X' | 'O' | null;
    mode: 'pvp' | 'pvc';
    difficulty: 'easy' | 'hard';
  }
): GameStats {
  const { winner, mode, difficulty } = params;
  const isDraw = winner === null;
  const isPlayerWin = mode === 'pvc' ? winner === 'X' : winner !== null;
  const points = isDraw ? 25 : isPlayerWin ? (mode === 'pvc' && difficulty === 'hard' ? 120 : 80) : 0;

  let summary = '';
  let outcome: GameHistoryEntry['outcome'] = 'draw';
  if (isDraw) {
    summary = 'Tic Tac Toe Draw';
    outcome = 'draw';
  } else if (mode === 'pvc') {
    summary = winner === 'X' ? 'Beat Computer (X)' : 'Computer Won (O)';
    outcome = winner === 'X' ? 'win' : 'loss';
  } else {
    summary = `Player ${winner} Won`;
    outcome = 'win';
  }

  const entry: GameHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    game: 'tic_tac_toe',
    outcome,
    summary,
    score: points,
    detail: mode === 'pvc' ? `vs Computer · ${difficulty === 'hard' ? 'Hard' : 'Easy'}` : 'Local 2 Players',
    playedAt: new Date().toISOString(),
  };

  const next: GameStats = {
    ...prev,
    totalGamesPlayed: prev.totalGamesPlayed + 1,
    totalWins: prev.totalWins + (isPlayerWin ? 1 : 0),
    totalDraws: prev.totalDraws + (isDraw ? 1 : 0),
    ticTacToeWins: prev.ticTacToeWins + (isPlayerWin ? 1 : 0),
    ticTacToeXWins: prev.ticTacToeXWins + (winner === 'X' ? 1 : 0),
    ticTacToeOWins: prev.ticTacToeOWins + (winner === 'O' ? 1 : 0),
    ticTacToeDraws: prev.ticTacToeDraws + (isDraw ? 1 : 0),
    bestOverallScore: Math.max(prev.bestOverallScore, prev.snakeHighScore, points),
    history: [entry, ...prev.history].slice(0, MAX_HISTORY_ITEMS),
  };

  saveStats(next);
  return next;
}

export function recordSnakeResult(
  prev: GameStats,
  params: {
    score: number;
    difficulty: 'easy' | 'medium' | 'hard';
    length: number;
  }
): GameStats {
  const { score, difficulty, length } = params;
  const isNewHigh = score > prev.snakeHighScore;
  const difficultyLabel =
    difficulty === 'easy' ? 'Easy' : difficulty === 'medium' ? 'Medium' : 'Hard';

  const entry: GameHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    game: 'snake',
    outcome: isNewHigh && score > 0 ? 'win' : 'completed',
    summary: isNewHigh && score > 0 ? `New Snake High Score` : `Snake Run Ended`,
    score,
    detail: `${difficultyLabel} · Length ${length}`,
    playedAt: new Date().toISOString(),
  };

  const snakeHighScore = Math.max(prev.snakeHighScore, score);
  const next: GameStats = {
    ...prev,
    totalGamesPlayed: prev.totalGamesPlayed + 1,
    totalWins: prev.totalWins + (isNewHigh && score > 0 ? 1 : 0),
    snakeHighScore,
    snakeLastScore: score,
    bestOverallScore: Math.max(prev.bestOverallScore, snakeHighScore),
    history: [entry, ...prev.history].slice(0, MAX_HISTORY_ITEMS),
  };

  saveStats(next);
  return next;
}

export function resetAllStats(): GameStats {
  saveStats(DEFAULT_STATS);
  return DEFAULT_STATS;
}
