import { useEffect } from 'react';
import { ASSET_PATHS } from '../models/types';
import { ImageWithFallback } from './ImageWithFallback';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1750);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#24243E] px-6 text-white">
      <div className="flex max-w-sm flex-col items-center text-center animate-fade-up">
        <div className="mb-7 h-28 w-28 overflow-hidden rounded-3xl shadow-2xl shadow-[#6558D3]/30 animate-float-gentle">
          <ImageWithFallback
            src={ASSET_PATHS.emblem}
            alt="Mini Game Hub logo"
            fallbackLabel="MGH"
            className="h-full w-full object-cover"
          />
        </div>

        <h1 className="font-display text-4xl font-bold tracking-tight text-white">
          Mini Game Hub
        </h1>
        <p className="mt-2 text-base font-medium text-[#FFB84D]">
          Play. Challenge. Win.
        </p>

        <div className="mt-9 h-1.5 w-52 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#6558D3] via-[#FFB84D] to-[#35B87F] animate-splash-progress" />
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 text-xs font-medium text-white/65 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFB84D]"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
