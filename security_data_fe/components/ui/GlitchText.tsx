"use client";

import React from "react";
import { motion } from "framer-motion";

interface GlitchTextProps {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

export function GlitchText({
  text,
  className = "",
  as: Component = "div",
}: GlitchTextProps) {
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <Component className={`relative inline-block group ${className}`}>
      <span className="relative z-10">{text}</span>
      {isMounted && (
        <>
          <motion.span
            className="absolute top-0 left-0 -z-10 w-full h-full text-soc-blue opacity-70"
            initial={false}
            animate={{
              x: [0, -2, 2, -1, 0],
              y: [0, 1, -1, 0],
              opacity: [0.7, 0.4, 0.7],
            }}
            transition={{
              duration: 0.2,
              repeat: Infinity,
              repeatDelay: 3,
              repeatType: "reverse",
            }}
          >
            {text}
          </motion.span>
          <motion.span
            className="absolute top-0 left-0 -z-10 w-full h-full text-soc-red opacity-70"
            initial={false}
            animate={{
              x: [0, 2, -2, 1, 0],
              y: [0, -1, 1, 0],
              opacity: [0.7, 0.4, 0.7],
            }}
            transition={{
              duration: 0.2,
              repeat: Infinity,
              repeatDelay: 4,
              repeatType: "reverse",
              delay: 0.1,
            }}
          >
            {text}
          </motion.span>
        </>
      )}
    </Component>
  );
}
