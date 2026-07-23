import { type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  neon?: boolean;
}

export function GlassCard({
  children,
  className,
  strong = false,
  neon = false,
  ...rest
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        strong ? 'glass-strong' : 'glass',
        neon && 'neon-border',
        'rounded-2xl',
        className,
      )}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
