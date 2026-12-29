import React, { useEffect, useState } from 'react';
import { HERO_SLIDES, HeroSlide } from '../../data/heroSlides';

interface SacredMosquesHeroBgProps {
  activeIndex: number;
  intervalMs?: number;
  onAdvance?: (nextIndex: number) => void;
}

/**
 * Calm full-bleed rotating background for the 9 Holy Mosque photos.
 * - Crossfades smoothly between slides (1.2s opacity transition).
 * - Applies a subtle Ken Burns drift on the active slide only (respects prefers-reduced-motion).
 * - Pauses rotation automatically while the tab is hidden.
 * - Quietly preloads the upcoming slide so transitions never flash.
 */
export const SacredMosquesHeroBg: React.FC<SacredMosquesHeroBgProps> = ({
  activeIndex,
  intervalMs = 9000,
  onAdvance,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [motionArmed, setMotionArmed] = useState(false);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setMotionArmed(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  // Preload the next slide quietly
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % HERO_SLIDES.length;
    const img = new Image();
    img.src = HERO_SLIDES[nextIdx].src;
  }, [activeIndex]);

  // Smooth auto-rotation paused when tab is backgrounded or reduced motion is preferred
  useEffect(() => {
    if (!onAdvance || reducedMotion) return;
    let timerId: number | null = null;
    const clear = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };
    const start = () => {
      clear();
      if (document.visibilityState !== 'visible') return;
      timerId = window.setInterval(() => {
        if (document.visibilityState !== 'visible') return;
        onAdvance((activeIndex + 1) % HERO_SLIDES.length);
      }, intervalMs);
    };
    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      clear();
      document.removeEventListener('visibilitychange', start);
    };
  }, [activeIndex, intervalMs, onAdvance, reducedMotion]);

  const current: HeroSlide = HERO_SLIDES[activeIndex] ?? HERO_SLIDES[0];
  const nextSlide: HeroSlide = HERO_SLIDES[(activeIndex + 1) % HERO_SLIDES.length];
  // Only mount active + immediate neighbor to keep DOM & decoded GPU memory ultra light
  const renderedSlides = current.id === nextSlide.id ? [current] : [current, nextSlide];

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#0A221D]">
      {renderedSlides.map((slide) => {
        const isActive = slide.id === current.id;
        return (
          <img
            key={slide.id}
            src={slide.src}
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[center_40%] will-change-transform"
            style={{
              opacity: isActive ? 0.94 : 0,
              transform: isActive && motionArmed && !reducedMotion ? 'scale(1.06)' : 'scale(1)',
              transition: reducedMotion
                ? 'opacity 600ms ease'
                : 'opacity 1200ms ease-in-out, transform 9500ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
            }}
          />
        );
      })}
      {/* Serene emerald atmospheric scrim keeping Arabic copy crisp while showcasing the mosques vividly */}
      <div className="absolute inset-0 bg-gradient-to-l from-[#07241E]/90 via-[#07241E]/56 to-[#07241E]/22" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#061A16]/72 via-transparent to-[#061A16]/20" />
    </div>
  );
};
