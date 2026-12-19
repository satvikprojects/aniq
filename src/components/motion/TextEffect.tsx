import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { cn } from '../../lib/utils';

type PresetType = 'fade' | 'blur' | 'slide';

interface TextEffectProps {
  children: string;
  per?: 'word' | 'char';
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  preset?: PresetType;
  delay?: number;
  trigger?: boolean;
}

const itemVariants: Record<PresetType, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
  },
  blur: {
    hidden: { opacity: 0, filter: 'blur(6px)', y: 12 },
    visible: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  },
  slide: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
  },
};

export function TextEffect({
  children,
  per = 'word',
  as = 'h1',
  className,
  preset = 'slide',
  delay = 0,
  trigger = true,
}: TextEffectProps) {
  const prefersReduced = useReducedMotion();
  const MotionTag = motion[as] as React.ComponentType<{
    initial: string;
    animate: string;
    variants: Variants;
    className?: string;
    children: React.ReactNode;
  }>;

  if (prefersReduced) {
    const PlainTag = as;
    return <PlainTag className={className}>{children}</PlainTag>;
  }

  const tokens = per === 'word' ? children.split(' ') : Array.from(children);

  return (
    <MotionTag
      initial="hidden"
      animate={trigger ? 'visible' : 'hidden'}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            delayChildren: delay,
            staggerChildren: per === 'char' ? 0.025 : 0.065,
          },
        },
      }}
      className={cn('inline-block', className)}
    >
      {tokens.map((tok, i) => (
        <motion.span
          key={`${tok}-${i}`}
          variants={itemVariants[preset]}
          className="inline-block whitespace-pre"
        >
          {tok}
          {per === 'word' && i < tokens.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </MotionTag>
  );
}
