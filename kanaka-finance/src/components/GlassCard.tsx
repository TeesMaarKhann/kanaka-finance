import React from 'react';
import { cn } from '../lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, id }) => {
  return (
    <div 
      id={id}
      className={cn(
        "bg-white/70 backdrop-blur-md border border-white/20 rounded-2xl shadow-lg p-6 transition-all duration-300 hover:shadow-xl",
        className
      )}
    >
      {children}
    </div>
  );
};
