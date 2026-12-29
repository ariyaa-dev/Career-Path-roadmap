import { useState } from 'react';
import { Compass } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  accentTone?: 'slate' | 'teal' | 'cobalt';
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  accentTone = 'slate',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  const toneClasses: Record<NonNullable<SafeImageProps['accentTone']>, string> = {
    slate: 'from-slate-100 via-slate-50 to-slate-200/70 text-slate-600',
    teal: 'from-teal-50 via-slate-50 to-teal-100/70 text-teal-800',
    cobalt: 'from-blue-50 via-slate-50 to-blue-100/70 text-blue-800',
  };

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br p-6 text-center ${toneClasses[accentTone]} ${className}`}
      >
        <Compass className="mb-2 h-8 w-8 opacity-60" aria-hidden="true" />
        <p className="text-sm font-medium">{fallbackTitle}</p>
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
