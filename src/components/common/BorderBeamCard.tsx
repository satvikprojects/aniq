import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

interface BorderBeamCardProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  delaySeconds?: number;
}

/** Animated brushed-gold lighting beam travelling around the edge. Inner fill matches section bg seamlessly. */
export function BorderBeamCard({
  children,
  className,
  innerClassName,
  delaySeconds = 0,
}: BorderBeamCardProps) {
  return (
    <div
      className={cn('border-beam-wrap', className)}
      style={{ animationDelay: `${delaySeconds}s` }}
    >
      <div
        className={cn(
          'relative h-full w-full rounded-[16.5px] bg-[#082724] px-3 py-4 text-center sm:px-5 sm:py-6 lg:py-7',
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}

interface CountUpValueProps {
  end: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/** Counts smoothly from 0 up to `end` when scrolled into view. */
export function CountUpValue({
  end,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 1400,
  className,
}: CountUpValueProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVal(end);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const startTs = performance.now();
          const tick = (now: number) => {
            const t = Math.min((now - startTs) / durationMs, 1);
            const eased = 1 - Math.pow(1 - t, 4);
            setVal(end * eased);
            if (t < 1) {
              requestAnimationFrame(tick);
            } else {
              setVal(end);
            }
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, durationMs]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {prefix}
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}
