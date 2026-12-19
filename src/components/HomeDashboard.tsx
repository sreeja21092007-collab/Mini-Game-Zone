import { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Moon,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ASSET_PATHS,
  type AppSettings,
  type GameStats,
  type ScreenRoute,
} from '../models/types';
import { ImageWithFallback } from './ImageWithFallback';

interface HomeDashboardProps {
  stats: GameStats;
  settings: AppSettings;
  onNavigate: (screen: ScreenRoute) => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

export function HomeDashboard({
  stats,
  settings,
  onNavigate,
  onToggleTheme,
  onToggleSound,
}: HomeDashboardProps) {
  const [guideTab, setGuideTab] = useState<'tic_tac_toe' | 'snake'>('tic_tac_toe');
  const recentHistory = stats.history.slice(0, 4);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12 animate-fade-up">
      {/* Welcome Hero Header */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl shadow-md shadow-[#6558D3]/15">
            <ImageWithFallback
              src={ASSET_PATHS.emblem}
              alt="Mini Game Hub emblem"
              fallbackLabel="MGH"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6558D3] dark:text-[#A99FFF]">
              Welcome back
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#24243E] dark:text-[#F4F3FF] sm:text-4xl text-balance">
              Play. Challenge. Win.
            </h1>
          </div>
        </div>

        {/* Utility controls placed in workspace area, not in top bar */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-xs font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/6 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
            aria-label={settings.soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#35B87F]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#F05A72]" aria-hidden="true" />
            )}
            <span>{settings.soundEnabled ? 'Sound on' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-3.5 text-xs font-medium text-[#24243E] shadow-sm transition-colors hover:bg-[#6558D3]/6 dark:bg-[#1F1F36] dark:text-[#F4F3FF] dark:hover:bg-[#2A2A48] whitespace-nowrap shrink-0"
            aria-label={settings.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            {settings.theme === 'light' ? (
              <Moon className="h-4 w-4 text-[#6558D3]" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 text-[#FFB84D]" aria-hidden="true" />
            )}
            <span>{settings.theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
          </button>
        </div>
      </section>

      {/* Available Games Section */}
      <section className="mt-9" aria-labelledby="games-heading">
        <div className="mb-4 flex items-baseline justify-between">
          <h2
            id="games-heading"
            className="font-display text-xl font-bold text-[#24243E] dark:text-[#F4F3FF]"
          >
            Available Games
          </h2>
          <span className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
            2 classic games ready to play
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Tic Tac Toe Card */}
          <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm shadow-[#24243E]/5 transition-transform duration-200 hover:-translate-y-0.5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F4FF] dark:bg-[#24243E]">
              <ImageWithFallback
                src={ASSET_PATHS.ticTacToeCover}
                alt="Tic Tac Toe board with indigo X and amber O pieces"
                fallbackLabel="Tic Tac Toe"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center gap-2 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                <span>Strategy</span>
                <span aria-hidden="true">·</span>
                <span>1–2 Players</span>
                <span aria-hidden="true">·</span>
                <span>Minimax AI</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF]">
                Tic Tac Toe
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#24243E]/72 dark:text-[#F4F3FF]/72">
                Challenge a friend on the same device or test your logic against an
                Easy or unbeatable Hard Minimax computer opponent.
              </p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#24243E]/8 pt-4 dark:border-white/10">
                <div className="text-xs text-[#24243E]/65 dark:text-[#F4F3FF]/65 tabular-nums">
                  {stats.ticTacToeWins} wins · {stats.ticTacToeDraws} draws
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('tic_tac_toe')}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#6558D3] px-5 text-sm font-semibold text-white transition-all hover:bg-[#5246BC] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6558D3]"
                >
                  <span>Play Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>

          {/* Snake Game Card */}
          <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm shadow-[#24243E]/5 transition-transform duration-200 hover:-translate-y-0.5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#24243E]">
              <ImageWithFallback
                src={ASSET_PATHS.snakeCover}
                alt="Emerald green snake moving across a dark indigo checkerboard toward an apple"
                fallbackLabel="Snake Game"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center gap-2 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                <span>Arcade</span>
                <span aria-hidden="true">·</span>
                <span>3 Speeds</span>
                <span aria-hidden="true">·</span>
                <span>Swipe &amp; Keys</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF]">
                Snake Game
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#24243E]/72 dark:text-[#F4F3FF]/72">
                Guide the snake across the grid, collect apples to grow longer,
                avoid walls and your own tail, and beat your personal high score.
              </p>
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#24243E]/8 pt-4 dark:border-white/10">
                <div className="text-xs text-[#24243E]/65 dark:text-[#F4F3FF]/65 tabular-nums">
                  Best score: {stats.snakeHighScore}
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('snake')}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#35B87F] px-5 text-sm font-semibold text-white transition-all hover:bg-[#2A9D6B] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35B87F]"
                >
                  <span>Play Now</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Full-width 4-Column Statistics Strip */}
      <section className="mt-10" aria-labelledby="stats-heading">
        <h2
          id="stats-heading"
          className="mb-4 font-display text-xl font-bold text-[#24243E] dark:text-[#F4F3FF]"
        >
          Your Statistics
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <p className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              Total Games Played
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#24243E] dark:text-[#F4F3FF] tabular-nums">
              {stats.totalGamesPlayed}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <p className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              Total Wins
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#35B87F] tabular-nums">
              {stats.totalWins}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <p className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              Snake High Score
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#6558D3] dark:text-[#9C92F5] tabular-nums">
              {stats.snakeHighScore}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
            <p className="text-xs font-medium text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              Best Overall Score
            </p>
            <p className="mt-2 font-mono text-3xl font-bold text-[#D98E1F] dark:text-[#FFB84D] tabular-nums">
              {stats.bestOverallScore}
            </p>
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Section: How to Play + Recent History */}
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* How to Play */}
        <div className="rounded-3xl bg-white p-6 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#24243E] dark:text-[#F4F3FF]">
              How to Play
            </h2>
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
              <button
                type="button"
                onClick={() => setGuideTab('tic_tac_toe')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  guideTab === 'tic_tac_toe'
                    ? 'bg-white text-[#6558D3] shadow-sm dark:bg-[#2A2A48] dark:text-[#C5BFFF]'
                    : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65 dark:hover:text-[#F4F3FF]'
                }`}
              >
                Tic Tac Toe
              </button>
              <button
                type="button"
                onClick={() => setGuideTab('snake')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  guideTab === 'snake'
                    ? 'bg-white text-[#35B87F] shadow-sm dark:bg-[#2A2A48] dark:text-[#6EE0AC]'
                    : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65 dark:hover:text-[#F4F3FF]'
                }`}
              >
                Snake Game
              </button>
            </div>
          </div>

          {guideTab === 'tic_tac_toe' ? (
            <ol className="mt-5 space-y-3 text-sm text-[#24243E]/80 dark:text-[#F4F3FF]/80">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#6558D3] pt-0.5 tabular-nums">
                  01
                </span>
                <span>Player X always moves first. Select any empty square on the 3×3 grid.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#6558D3] pt-0.5 tabular-nums">
                  02
                </span>
                <span>Line up three matching marks horizontally, vertically, or diagonally to win.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#6558D3] pt-0.5 tabular-nums">
                  03
                </span>
                <span>Switch between local Player vs Player and AI mode with Easy or Hard Minimax logic.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#6558D3] pt-0.5 tabular-nums">
                  04
                </span>
                <span>If all nine squares fill with no three-in-a-row, the round ends in a draw.</span>
              </li>
            </ol>
          ) : (
            <ol className="mt-5 space-y-3 text-sm text-[#24243E]/80 dark:text-[#F4F3FF]/80">
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#35B87F] pt-0.5 tabular-nums">
                  01
                </span>
                <span>Steer using arrow keys, WASD, touch swipes, or the on-screen directional pad.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#35B87F] pt-0.5 tabular-nums">
                  02
                </span>
                <span>Eat apples to score points and grow longer. Harder speeds award more points per apple.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#35B87F] pt-0.5 tabular-nums">
                  03
                </span>
                <span>Avoid colliding with the walls or your own body. Opposite reversals are safely blocked.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-mono text-xs font-bold text-[#35B87F] pt-0.5 tabular-nums">
                  04
                </span>
                <span>Press Space or the Pause button anytime to take a break and resume seamlessly.</span>
              </li>
            </ol>
          )}
        </div>

        {/* Recent Game History */}
        <div className="flex flex-col rounded-3xl bg-white p-6 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-[#24243E] dark:text-[#F4F3FF]">
              Recent History
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6558D3] hover:underline dark:text-[#A99FFF] whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentHistory.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <Trophy className="h-8 w-8 text-[#FFB84D]" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-[#24243E] dark:text-[#F4F3FF]">
                No matches played yet
              </p>
              <p className="mt-1 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                Complete a round of Tic Tac Toe or Snake to record your stats.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#24243E]/8 dark:divide-white/8">
              {recentHistory.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                      {item.summary}
                    </p>
                    <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                      {item.game === 'tic_tac_toe' ? 'Tic Tac Toe' : 'Snake Game'} · {item.detail}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        item.outcome === 'win'
                          ? 'text-[#35B87F]'
                          : item.outcome === 'loss'
                          ? 'text-[#F05A72]'
                          : 'text-[#24243E]/75 dark:text-[#F4F3FF]/75'
                      }`}
                    >
                      {item.score > 0 ? `+${item.score}` : '0'} pts
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
