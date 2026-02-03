'use client';

import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CyberCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  variant?: 'default' | 'alert' | 'success';
  delay?: number;
}

export function CyberCard({
  children,
  className = '',
  title,
  variant = 'default',
  delay = 0
}: CyberCardProps) {
  const borderColors = {
    default:
    'border-soc-blue/30 hover:border-soc-blue/60 hover:shadow-glow-blue',
    alert:
    'border-soc-amber/30 hover:border-soc-amber/60 hover:shadow-glow-amber',
    success:
    'border-soc-emerald/30 hover:border-soc-emerald/60 hover:shadow-glow-blue'
  };
  const titleColors = {
    default: 'text-soc-blue',
    alert: 'text-soc-amber',
    success: 'text-soc-emerald'
  };
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20
      }}
      animate={{
        opacity: 1,
        y: 0
      }}
      transition={{
        duration: 0.5,
        delay
      }}
      className={`relative bg-soc-card/50 border ${borderColors[variant]} transition-all duration-300 backdrop-blur-sm overflow-hidden flex flex-col ${className}`}>

      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-current opacity-50" />
      <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-current opacity-50" />
      <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-current opacity-50" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-current opacity-50" />

      {title &&
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between bg-white/5">
          <h3
          className={`font-mono text-xs uppercase tracking-widest font-bold ${titleColors[variant]}`}>

            {title}
          </h3>
          <div className="flex space-x-1">
            <div
            className={`w-1.5 h-1.5 rounded-full ${variant === 'alert' ? 'bg-soc-amber animate-pulse' : 'bg-soc-blue'}`} />

            <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
          </div>
        </div>
      }

      <div className="p-4 flex-1 relative z-10">{children}</div>

      {/* Subtle scanline overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] scanline z-0" />
    </motion.div>);
}

