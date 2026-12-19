import React, { useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';

interface InfiniteSliderProps {
  children: React.ReactNode;
  gap?: number;
  speedSeconds?: number;
  hoverSlowFactor?: number; // e.g. 0.2 = exact 1/5 speed on hover with zero jump!
  className?: string;
}

export function InfiniteSlider({
  children,
  gap = 56,
  speedSeconds = 26,
  hoverSlowFactor = 0.2,
  className,
}: InfiniteSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<Animation | null>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const anim = el.animate(
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: 'translate3d(-50%, 0, 0)' },
      ],
      {
        duration: speedSeconds * 1000,
        iterations: Infinity,
        easing: 'linear',
      }
    );
    animRef.current = anim;

    return () => {
      anim.cancel();
      animRef.current = null;
    };
  }, [speedSeconds]);

  const handleEnter = () => {
    if (animRef.current) animRef.current.playbackRate = hoverSlowFactor;
  };

  const handleLeave = () => {
    if (animRef.current) animRef.current.playbackRate = 1;
  };

  return (
    <div
      className={cn('relative flex overflow-hidden select-none', className)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        maskImage: 'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
      }}
    >
      <div
        ref={trackRef}
        className="flex shrink-0 items-center will-change-transform"
        style={{ gap: `${gap}px`, paddingRight: `${gap}px` }}
      >
        <div className="flex shrink-0 items-center" style={{ gap: `${gap}px` }}>
          {children}
        </div>
        <div className="flex shrink-0 items-center" style={{ gap: `${gap}px` }} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
