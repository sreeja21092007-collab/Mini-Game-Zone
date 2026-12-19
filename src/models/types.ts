export type ScreenRoute = 'home' | 'tic_tac_toe' | 'snake' | 'history' | 'settings';

export type PlayerSymbol = 'X' | 'O';
export type BoardCell = PlayerSymbol | null;
export type TicTacToeMode = 'pvp' | 'pvc';
export type AIDifficulty = 'easy' | 'hard';
export type TicTacToeStatus =
  | 'initial'
  | 'player_x_turn'
  | 'player_o_turn'
  | 'computer_turn'
  | 'won'
  | 'draw';

export type SnakeDirection = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export type SnakeDifficulty = 'easy' | 'medium' | 'hard';
export type SnakeStatus = 'ready' | 'running' | 'paused' | 'game_over';
export type SnakePaletteId = 'emerald' | 'indigo' | 'amber';

export interface GridPosition {
  x: number;
  y: number;
}

export interface GameHistoryEntry {
  id: string;
  game: 'tic_tac_toe' | 'snake';
  outcome: 'win' | 'loss' | 'draw' | 'completed';
  summary: string;
  score: number;
  detail: string;
  playedAt: string;
}

export interface GameStats {
  totalGamesPlayed: number;
  totalWins: number;
  totalDraws: number;
  ticTacToeWins: number;
  ticTacToeXWins: number;
  ticTacToeOWins: number;
  ticTacToeDraws: number;
  snakeHighScore: number;
  snakeLastScore: number;
  bestOverallScore: number;
  history: GameHistoryEntry[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  defaultTttMode: TicTacToeMode;
  defaultTttDifficulty: AIDifficulty;
  defaultSnakeDifficulty: SnakeDifficulty;
  snakePalette: SnakePaletteId;
}

export interface SnakePaletteConfig {
  id: SnakePaletteId;
  label: string;
  head: string;
  body: string;
  bodyAlt: string;
  food: string;
  foodHighlight: string;
}

export const SNAKE_PALETTES: Record<SnakePaletteId, SnakePaletteConfig> = {
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    head: '#259B69',
    body: '#35B87F',
    bodyAlt: '#4BC992',
    food: '#F05A72',
    foodHighlight: '#FF9AAC',
  },
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    head: '#4F42BC',
    body: '#6558D3',
    bodyAlt: '#8276E5',
    food: '#FFB84D',
    foodHighlight: '#FFE0A3',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    head: '#D98E1F',
    body: '#FFB84D',
    bodyAlt: '#FFC977',
    food: '#F05A72',
    foodHighlight: '#FF9AAC',
  },
};

export const ASSET_PATHS = {
  emblem: '/src/assets/images/mini_game_hub_emblem_1797691053046.jpg',
  ticTacToeCover: '/src/assets/images/tic_tac_toe_cover_1797691050934.jpg',
  snakeCover: '/src/assets/images/snake_game_cover_1797691053167.jpg',
} as const;
