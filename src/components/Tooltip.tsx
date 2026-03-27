import React from 'react';
import { motion } from 'motion/react';

interface TooltipProps {
  title: string;
  description: string;
  impact?: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  key?: React.Key;
}

export const Tooltip = ({ title, description, impact, children, position = 'top' }: TooltipProps) => {
  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowClasses = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-[var(--ink)]',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-[var(--ink)]',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-[var(--ink)]',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-[var(--ink)]',
  };

  return (
    <div className="group relative inline-block">
      {children}
      <div className={`absolute ${positionClasses[position]} hidden group-hover:block z-50 w-64 pointer-events-none`}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: position === 'top' ? 10 : -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-[var(--ink)] text-[var(--paper)] p-3 rounded-xl border border-white/10 shadow-2xl text-left space-y-2"
        >
          <p className="text-[10px] font-black uppercase tracking-widest text-accent">{title}</p>
          <p className="text-[10px] opacity-80 leading-tight">{description}</p>
          {impact && <p className="text-[9px] font-bold text-accent/80 italic">{impact}</p>}
          <div className={`absolute border-8 border-transparent ${arrowClasses[position]}`} />
        </motion.div>
      </div>
    </div>
  );
};
