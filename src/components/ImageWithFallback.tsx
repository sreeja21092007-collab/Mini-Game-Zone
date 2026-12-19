import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackLabel,
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#6558D3]/15 via-[#FFB84D]/10 to-[#35B87F]/15 text-[#24243E] dark:text-[#F4F3FF] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gamepad2 className="h-10 w-10 text-[#6558D3]" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-2 text-sm font-medium opacity-80">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
