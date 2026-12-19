import {
  type GridPosition,
  type SnakeDifficulty,
  type SnakeDirection,
} from '../models/types';

export const SNAKE_GRID_SIZE = 18;

export const SPEED_MS_BY_DIFFICULTY: Record<SnakeDifficulty, number> = {
  easy: 190,
  medium: 125,
  hard: 82,
};

export const SCORE_PER_FOOD: Record<SnakeDifficulty, number> = {
  easy: 10,
  medium: 15,
  hard: 25,
};

export function createInitialSnake(gridSize = SNAKE_GRID_SIZE): GridPosition[] {
  const centerY = Math.floor(gridSize / 2);
  const startX = Math.floor(gridSize / 2) - 1;
  return [
    { x: startX + 1, y: centerY },
    { x: startX, y: centerY },
    { x: startX - 1, y: centerY },
  ];
}

export function isOppositeDirection(a: SnakeDirection, b: SnakeDirection): boolean {
  return (
    (a === 'UP' && b === 'DOWN') ||
    (a === 'DOWN' && b === 'UP') ||
    (a === 'LEFT' && b === 'RIGHT') ||
    (a === 'RIGHT' && b === 'LEFT')
  );
}

export function getNextHeadPosition(
  head: GridPosition,
  direction: SnakeDirection
): GridPosition {
  switch (direction) {
    case 'UP':
      return { x: head.x, y: head.y - 1 };
    case 'DOWN':
      return { x: head.x, y: head.y + 1 };
    case 'LEFT':
      return { x: head.x - 1, y: head.y };
    case 'RIGHT':
      return { x: head.x + 1, y: head.y };
  }
}

export function checkWallCollision(
  pos: GridPosition,
  gridSize = SNAKE_GRID_SIZE
): boolean {
  return pos.x < 0 || pos.y < 0 || pos.x >= gridSize || pos.y >= gridSize;
}

export function checkSelfCollision(
  head: GridPosition,
  body: readonly GridPosition[]
): boolean {
  return body.some((segment) => segment.x === head.x && segment.y === head.y);
}

export function generateFoodPosition(
  snake: readonly GridPosition[],
  gridSize = SNAKE_GRID_SIZE
): GridPosition {
  const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
  const freeCells: GridPosition[] = [];

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!occupied.has(`${x},${y}`)) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return { x: 0, y: 0 };
  }
  return freeCells[Math.floor(Math.random() * freeCells.length)];
}
