"use client";

import React, { ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";

interface CyberButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function CyberButton({
  children,
  className = "",
  variant = "primary",
  size = "md",
  isLoading,
  ...props
}: CyberButtonProps) {
  const variants = {
    primary: "bg-soc-blue text-black hover:shadow-glow-blue border-soc-blue",
    secondary:
      "bg-soc-amber text-black hover:shadow-glow-amber border-soc-amber",
    danger: "bg-soc-red text-white hover:shadow-glow-red border-soc-red",
    outline:
      "bg-transparent text-soc-blue border-soc-blue/50 hover:border-soc-blue hover:shadow-glow-blue",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-6 py-2.5 text-sm",
    lg: "px-8 py-3 text-base",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative font-mono uppercase tracking-widest font-bold border
        transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
        ${sizes[size]}
        ${className}
      `}
      disabled={isLoading}
      {...props}
    >
      {/* Corner cut effect (simulated with CSS or clip-path if needed, but simple borders are fine for now) */}
      <div className="absolute top-0 left-0 w-1 h-1 bg-white/20" />
      <div className="absolute bottom-0 right-0 w-1 h-1 bg-white/20" />

      {isLoading ? (
        <div className="flex items-center justify-center space-x-2">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>Đang xử lý...</span>
        </div>
      ) : (
        children
      )}
    </motion.button>
  );
}
