import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MinusCircle,
  Trophy,
  XCircle,
} from 'lucide-react';
import { type GameHistoryEntry, type GameStats } from '../models/types';

interface HistoryViewProps {
  stats: GameStats;
  onBackHome: () => void;
}

type HistoryFilter = 'all' | 'tic_tac_toe' | 'snake';

function formatTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recent';
  }
}

function outcomeMeta(outcome: GameHistoryEntry['outcome']) {
  switch (outcome) {
    case 'win':
      return {
        label: 'Win',
        icon: CheckCircle2,
        className: 'text-[#259B69] dark:text-[#6EE0AC]',
      };
    case 'loss':
      return {
        label: 'Loss',
        icon: XCircle,
        className: 'text-[#D63F5A] dark:text-[#FF8599]',
      };
    case 'draw':
      return {
        label: 'Draw',
        icon: MinusCircle,
        className: 'text-[#B57410] dark:text-[#FFD285]',
      };
    default:
      return {
        label: 'Finished',
        icon: Clock,
        className: 'text-[#6558D3] dark:text-[#A99FFF]',
      };
  }
}

export function HistoryView({ stats, onBackHome }: HistoryViewProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');

  const filtered = stats.history.filter((entry) => {
    if (filter === 'all') return true;
    return entry.game === filter;
  });

  return (
    <main className="mx-auto max-w-4xl px-5 py-7 sm:px-8 sm:py-10 animate-fade-up">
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
          Game History
        </h1>

        <div className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm dark:bg-[#1F1F36]">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'tic_tac_toe', label: 'Tic Tac Toe' },
              { id: 'snake', label: 'Snake' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-[#6558D3] text-white'
                  : 'text-[#24243E]/70 hover:text-[#24243E] dark:text-[#F4F3FF]/70 dark:hover:text-[#F4F3FF]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Bar */}
      <section className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Matches</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#24243E] dark:text-[#F4F3FF] tabular-nums">
            {stats.totalGamesPlayed}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Wins</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#35B87F] tabular-nums">
            {stats.totalWins}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Draws</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#D98E1F] dark:text-[#FFB84D] tabular-nums">
            {stats.totalDraws}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm shadow-[#24243E]/5 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
          <p className="text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60">Snake Best</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#6558D3] dark:text-[#9C92F5] tabular-nums">
            {stats.snakeHighScore}
          </p>
        </div>
      </section>

      {/* History List */}
      <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm shadow-[#24243E]/5 sm:p-6 dark:bg-[#1F1F36] dark:shadow-none dark:ring-1 dark:ring-white/8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Trophy className="h-10 w-10 text-[#FFB84D]" aria-hidden="true" />
            <h2 className="mt-3 font-display text-lg font-bold text-[#24243E] dark:text-[#F4F3FF]">
              No matches recorded
            </h2>
            <p className="mt-1 max-w-xs text-sm text-[#24243E]/60 dark:text-[#F4F3FF]/60">
              Play a round of Tic Tac Toe or Snake Game and your results will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#24243E]/10 text-xs font-medium text-[#24243E]/60 dark:border-white/10 dark:text-[#F4F3FF]/60">
                  <th className="pb-3 pr-4">Result</th>
                  <th className="pb-3 pr-4">Game</th>
                  <th className="pb-3 pr-4">Details</th>
                  <th className="pb-3 pr-4">Played</th>
                  <th className="pb-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24243E]/8 dark:divide-white/8">
                {filtered.map((entry) => {
                  const meta = outcomeMeta(entry.outcome);
                  const OutcomeIcon = meta.icon;
                  return (
                    <tr key={entry.id}>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.className}`}
                        >
                          <OutcomeIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{meta.label}</span>
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#24243E] dark:text-[#F4F3FF]">
                        {entry.summary}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#24243E]/65 dark:text-[#F4F3FF]/65">
                        {entry.game === 'tic_tac_toe' ? 'Tic Tac Toe' : 'Snake Game'} · {entry.detail}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[#24243E]/60 dark:text-[#F4F3FF]/60 whitespace-nowrap">
                        {formatTimestamp(entry.playedAt)}
                      </td>
                      <td className="py-3.5 text-right font-mono font-bold text-[#24243E] dark:text-[#F4F3FF] tabular-nums">
                        {entry.score > 0 ? `+${entry.score}` : '0'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
