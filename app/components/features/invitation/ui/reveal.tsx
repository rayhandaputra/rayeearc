import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { RevealVariant } from '../types';

type RevealProps = {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  once?: boolean;
  className?: string;
};

export function Reveal({
  children,
  variant = 'fade-up',
  delay = 0,
  once = true,
  className,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const initial =
    variant === 'scale'
      ? { opacity: 0, scale: 0.96 }
      : variant === 'fade-in'
        ? { opacity: 0 }
        : { opacity: 0, y: 18 };

  const visible =
    variant === 'scale'
      ? { opacity: 1, scale: 1 }
      : variant === 'fade-in'
        ? { opacity: 1 }
        : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={initial}
      whileInView={visible}
      viewport={{ once, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
