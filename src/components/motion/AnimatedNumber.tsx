import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { cn } from '../../lib/utils';

interface AnimatedNumberProps {
  value: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  formatIndian?: boolean;
}

export function AnimatedNumber({
  value,
  className,
  prefix = '',
  suffix = '',
  decimals = 0,
  formatIndian = false,
}: AnimatedNumberProps) {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, { stiffness: 120, damping: 28 });

  const displayVal = useTransform(springVal, (curr) => {
    const fixed = Number(curr.toFixed(decimals));
    const numStr = formatIndian
      ? new Intl.NumberFormat('en-IN', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(fixed)
      : fixed.toFixed(decimals);
    return `${prefix}${numStr}${suffix}`;
  });

  useEffect(() => {
    motionVal.set(value);
  }, [motionVal, value]);

  if (prefersReduced) {
    const formatted = formatIndian
      ? new Intl.NumberFormat('en-IN', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(value)
      : value.toFixed(decimals);
    return (
      <span className={cn('tabular-nums', className)}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }

  return <motion.span className={cn('tabular-nums', className)}>{displayVal}</motion.span>;
}
