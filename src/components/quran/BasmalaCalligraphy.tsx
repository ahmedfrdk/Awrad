import React from 'react';

interface BasmalaCalligraphyProps {
  color: string;
  heightPx?: number;
  className?: string;
}

/**
 * Renders the classic vocalized Madinah Mushaf Naskh Basmala calligraphy from the
 * bundled local `/mushaf/basmala.svg` using CSS mask-image so it scales crisply at
 * any resolution, works 100% offline, and matches every paper theme automatically.
 */
export const BasmalaCalligraphy: React.FC<BasmalaCalligraphyProps> = ({
  color,
  heightPx = 30,
  className = '',
}) => {
  return (
    <div
      role="img"
      aria-label="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"
      className={`mx-auto max-w-[88%] select-none pointer-events-none ${className}`}
      style={{
        height: `${heightPx}px`,
        aspectRatio: '17168 / 3372',
        backgroundColor: color,
        WebkitMaskImage: "url('/mushaf/basmala.svg')",
        WebkitMaskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskImage: "url('/mushaf/basmala.svg')",
        maskSize: 'contain',
        maskRepeat: 'no-repeat',
        maskPosition: 'center',
      }}
    />
  );
};
