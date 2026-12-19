import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { type ScreenRoute } from '../models/types';

interface GameHeaderProps {
  activeScreen: ScreenRoute;
  onNavigate: (screen: ScreenRoute) => void;
}

const NAV_ITEMS: ReadonlyArray<{ id: ScreenRoute; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'tic_tac_toe', label: 'Tic Tac Toe' },
  { id: 'snake', label: 'Snake' },
  { id: 'history', label: 'History' },
  { id: 'settings', label: 'Settings' },
];

export function GameHeader({ activeScreen, onNavigate }: GameHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (screen: ScreenRoute) => {
    onNavigate(screen);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#24243E]/8 bg-[#F5F4FF]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#141426]/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-lg font-bold tracking-tight text-[#24243E] transition-colors hover:text-[#6558D3] dark:text-[#F4F3FF] dark:hover:text-[#9C92F5] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6558D3]"
        >
          Mini Game Hub
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6558D3] ${
                  isActive
                    ? 'text-[#6558D3] dark:text-[#B4ACFF]'
                    : 'text-[#24243E]/70 hover:text-[#24243E] dark:text-[#F4F3FF]/70 dark:hover:text-[#F4F3FF]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#6558D3] dark:bg-[#FFB84D]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleNavClick(activeScreen === 'home' ? 'tic_tac_toe' : 'home')
            }
            className="hidden rounded-xl bg-[#6558D3] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#5246BC] active:scale-[0.98] whitespace-nowrap shrink-0 md:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6558D3]"
          >
            {activeScreen === 'home' ? 'Quick Play' : 'Dashboard'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#24243E] transition-colors hover:bg-[#24243E]/6 dark:text-[#F4F3FF] dark:hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#24243E]/8 bg-white px-5 py-3 dark:border-white/10 dark:bg-[#1F1F36] md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#6558D3]/10 text-[#6558D3] dark:bg-[#6558D3]/25 dark:text-[#C5BFFF]'
                      : 'text-[#24243E]/80 hover:bg-[#24243E]/5 dark:text-[#F4F3FF]/80 dark:hover:bg-white/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
