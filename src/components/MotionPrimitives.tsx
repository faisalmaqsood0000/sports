import React from 'react';
import { motion } from 'motion/react';

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FadeSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  id?: string;
}

export const FadeSection: React.FC<FadeSectionProps> = ({
  children,
  className = '',
  delay = 0,
  id,
}) => {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.6, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.section>
  );
};

interface PageTransitionProps {
  viewKey: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ viewKey, children }) => {
  return (
    <motion.div
      key={viewKey}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: EASE_SMOOTH }}
    >
      {children}
    </motion.div>
  );
};
