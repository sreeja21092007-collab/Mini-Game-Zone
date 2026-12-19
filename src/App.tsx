/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { GameHeader } from './components/GameHeader';
import { HistoryView } from './components/HistoryView';
import { HomeDashboard } from './components/HomeDashboard';
import { SettingsView } from './components/SettingsView';
import { SnakeGameScreen } from './components/SnakeGameScreen';
import { SplashScreen } from './components/SplashScreen';
import { TicTacToeScreen } from './components/TicTacToeScreen';
import {
  type AIDifficulty,
  type AppSettings,
  type GameStats,
  type PlayerSymbol,
  type ScreenRoute,
  type SnakeDifficulty,
  type SnakePaletteId,
  type TicTacToeMode,
} from './models/types';
import {
  loadSettings,
  loadStats,
  recordSnakeResult,
  recordTicTacToeResult,
  resetAllStats,
  saveSettings,
} from './services/scoreService';
import { soundService } from './services/soundService';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeScreen, setActiveScreen] = useState<ScreenRoute>('home');
  const [stats, setStats] = useState<GameStats>(() => loadStats());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Sync sound engine state
  useEffect(() => {
    soundService.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleNavigate = useCallback((screen: ScreenRoute) => {
    soundService.playTap();
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleTicTacToeCompleted = useCallback(
    (result: {
      winner: PlayerSymbol | null;
      mode: TicTacToeMode;
      difficulty: AIDifficulty;
    }) => {
      setStats((prev) => recordTicTacToeResult(prev, result));
    },
    []
  );

  const handleSnakeCompleted = useCallback(
    (result: {
      score: number;
      difficulty: SnakeDifficulty;
      length: number;
    }) => {
      setStats((prev) => recordSnakeResult(prev, result));
    },
    []
  );

  const handleSnakePaletteChange = useCallback(
    (snakePalette: SnakePaletteId) => {
      handleUpdateSettings({ snakePalette });
    },
    [handleUpdateSettings]
  );

  const handleResetStats = useCallback(() => {
    setStats(resetAllStats());
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4FF] text-[#24243E] transition-colors duration-200 dark:bg-[#141426] dark:text-[#F4F3FF]">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <GameHeader activeScreen={activeScreen} onNavigate={handleNavigate} />

      <div className="flex-1">
        {activeScreen === 'home' && (
          <HomeDashboard
            stats={stats}
            settings={settings}
            onNavigate={handleNavigate}
            onToggleTheme={() =>
              handleUpdateSettings({
                theme: settings.theme === 'light' ? 'dark' : 'light',
              })
            }
            onToggleSound={() =>
              handleUpdateSettings({ soundEnabled: !settings.soundEnabled })
            }
          />
        )}

        {activeScreen === 'tic_tac_toe' && (
          <TicTacToeScreen
            defaultMode={settings.defaultTttMode}
            defaultDifficulty={settings.defaultTttDifficulty}
            onBackHome={() => handleNavigate('home')}
            onGameCompleted={handleTicTacToeCompleted}
          />
        )}

        {activeScreen === 'snake' && (
          <SnakeGameScreen
            highScore={stats.snakeHighScore}
            isDarkTheme={settings.theme === 'dark'}
            defaultDifficulty={settings.defaultSnakeDifficulty}
            defaultPalette={settings.snakePalette}
            onPaletteChange={handleSnakePaletteChange}
            onBackHome={() => handleNavigate('home')}
            onGameCompleted={handleSnakeCompleted}
          />
        )}

        {activeScreen === 'history' && (
          <HistoryView
            stats={stats}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {activeScreen === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetStats={handleResetStats}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </div>

      <footer className="border-t border-[#24243E]/8 py-6 dark:border-white/8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#24243E]/55 sm:px-8 dark:text-[#F4F3FF]/55">
          <span>Mini Game Hub · Play. Challenge. Win.</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('tic_tac_toe')}
              className="hover:text-[#6558D3] dark:hover:text-[#A99FFF]"
            >
              Tic Tac Toe
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('snake')}
              className="hover:text-[#35B87F]"
            >
              Snake Game
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              className="hover:text-[#6558D3] dark:hover:text-[#A99FFF]"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
