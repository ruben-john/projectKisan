import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export const GlassCard = ({ children, className = '', hover = true }: GlassCardProps) => {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, boxShadow: 'var(--shadow-neon)' } : undefined}
      className={`rounded-2xl border border-border bg-gradient-card p-6 shadow-glass backdrop-blur-glass transition-all ${className}`}
    >
      {children}
    </motion.div>
  );
};
