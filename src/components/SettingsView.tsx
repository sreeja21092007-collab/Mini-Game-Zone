import { useState } from 'react';
import {
  ArrowLeft,
  Moon,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SNAKE_PALETTES,
  type AIDifficulty,
  type AppSettings,
  type SnakeDifficulty,
  type SnakePaletteId,
  type TicTacToeMode,
} from '../models/types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetStats: () => void;
  onBackHome: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetStats,
  onBackHome,
}: SettingsViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleConfirmReset = () => {
    onResetStats();
    setConfirmingReset(false);
    setResetDone(true);
    window.setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-7 sm:px-8 sm:py-10 animate-fade-up">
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
          Settings
        </h1>

        <div className="hidden w-28 sm:block" aria-hidden="true" />
      </div>

      <div className="mt-6 space-y-5">
        {/* Appearance & Audio */}
        <section className="rounded-3xl bg-white p-6 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <h2 className="font-display text-lg font-bold text-[#24243E] dark:text-[#F4F3FF]">
            Appearance &amp; Audio
          </h2>

          <div className="mt-5 divide-y divide-[#24243E]/8 dark:divide-white/8">
            <div className="flex items-center justify-between gap-4 pb-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Theme
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Switch between light and dark color palettes.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    settings.theme === 'light'
                      ? 'bg-white text-[#6558D3] shadow-sm'
                      : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    settings.theme === 'dark'
                      ? 'bg-[#2A2A48] text-[#FFB84D] shadow-sm'
                      : 'text-[#24243E]/65 hover:text-[#24243E] dark:text-[#F4F3FF]/65'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Sound Effects
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Play synthesized chimes for moves, apples, and wins.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  settings.soundEnabled
                    ? 'bg-[#35B87F]/15 text-[#1F7F55] dark:bg-[#35B87F]/25 dark:text-[#6EE0AC]'
                    : 'bg-[#F05A72]/15 text-[#B52F48] dark:bg-[#F05A72]/25 dark:text-[#FF8EA1]'
                }`}
              >
                {settings.soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>Enabled</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>Muted</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Default Game Preferences */}
        <section className="rounded-3xl bg-white p-6 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <h2 className="font-display text-lg font-bold text-[#24243E] dark:text-[#F4F3FF]">
            Game Defaults
          </h2>

          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Tic Tac Toe Mode
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Initial opponent selection when launching Tic Tac Toe.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
                {(['pvc', 'pvp'] as TicTacToeMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultTttMode: m })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      settings.defaultTttMode === m
                        ? 'bg-white text-[#6558D3] shadow-sm dark:bg-[#2A2A48] dark:text-[#C5BFFF]'
                        : 'text-[#24243E]/65 dark:text-[#F4F3FF]/65'
                    }`}
                  >
                    {m === 'pvc' ? 'vs Computer' : '2 Players'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Default AI Difficulty
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Hard uses unbeatable Minimax search.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
                {(['easy', 'hard'] as AIDifficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultTttDifficulty: d })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      settings.defaultTttDifficulty === d
                        ? 'bg-white text-[#6558D3] shadow-sm dark:bg-[#2A2A48] dark:text-[#C5BFFF]'
                        : 'text-[#24243E]/65 dark:text-[#F4F3FF]/65'
                    }`}
                  >
                    {d === 'easy' ? 'Easy' : 'Hard'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Default Snake Speed
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Starting speed level for new Snake runs.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
                {(['easy', 'medium', 'hard'] as SnakeDifficulty[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultSnakeDifficulty: d })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      settings.defaultSnakeDifficulty === d
                        ? 'bg-white text-[#35B87F] shadow-sm dark:bg-[#2A2A48] dark:text-[#6EE0AC]'
                        : 'text-[#24243E]/65 dark:text-[#F4F3FF]/65'
                    }`}
                  >
                    {d === 'easy' ? 'Easy' : d === 'medium' ? 'Medium' : 'Hard'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                  Snake Color Theme
                </p>
                <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
                  Customize snake body and food colors.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5F4FF] p-1 dark:bg-[#141426]">
                {(Object.keys(SNAKE_PALETTES) as SnakePaletteId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ snakePalette: id })}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      settings.snakePalette === id
                        ? 'bg-white text-[#24243E] shadow-sm dark:bg-[#2A2A48] dark:text-[#F4F3FF]'
                        : 'text-[#24243E]/65 dark:text-[#F4F3FF]/65'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: SNAKE_PALETTES[id].body }}
                      aria-hidden="true"
                    />
                    <span>{SNAKE_PALETTES[id].label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Data & Statistics */}
        <section className="rounded-3xl bg-white p-6 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <h2 className="font-display text-lg font-bold text-[#24243E] dark:text-[#F4F3FF]">
            Saved Data
          </h2>
          <p className="mt-1 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">
            Scores and match history are saved automatically in your browser local storage.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            {confirmingReset ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#D63F5A] dark:text-[#FF8599]">
                  Clear all stats and history?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="inline-flex h-10 items-center rounded-xl bg-[#F05A72] px-4 text-xs font-semibold text-white hover:bg-[#D6455E] whitespace-nowrap shrink-0"
                >
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="inline-flex h-10 items-center rounded-xl bg-[#F5F4FF] px-4 text-xs font-semibold text-[#24243E] dark:bg-[#141426] dark:text-[#F4F3FF] whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#F05A72]/12 px-4 text-xs font-semibold text-[#B52F48] transition-colors hover:bg-[#F05A72]/20 dark:bg-[#F05A72]/20 dark:text-[#FF8EA1] whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Reset Statistics</span>
              </button>
            )}

            {resetDone && (
              <span className="text-xs font-semibold text-[#35B87F]">
                Statistics reset successfully.
              </span>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
