"use client";

import React, { InputHTMLAttributes } from "react";
import { LucideIcon } from "lucide-react";

interface CyberInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  error?: string;
}

export function CyberInput({
  label,
  icon: Icon,
  error,
  className = "",
  ...props
}: CyberInputProps) {
  return (
    <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
      <label className="font-mono text-[10px] uppercase tracking-widest text-soc-slate ml-1">
        {label}
      </label>
      <div className="relative group">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-soc-blue/50 group-focus-within:text-soc-blue transition-colors duration-300">
            <Icon size={16} />
          </div>
        )}
        <input
          className={`
            w-full bg-soc-card/30 border border-soc-border 
            ${Icon ? "pl-10" : "pl-4"} pr-4 py-2.5 
            font-mono text-sm text-white placeholder:text-soc-slate/30
            focus:outline-none focus:border-soc-blue focus:shadow-glow-blue/20
            transition-all duration-300
            ${error ? "border-soc-red focus:border-soc-red focus:shadow-glow-red/20" : ""}
          `}
          {...props}
        />
        {/* Accent line */}
        <div className="absolute bottom-0 left-0 w-0 h-[1px] bg-soc-blue group-focus-within:w-full transition-all duration-500" />
      </div>
      {error && (
        <span className="font-mono text-[10px] text-soc-red tracking-wider ml-1">
          {error}
        </span>
      )}
    </div>
  );
}
