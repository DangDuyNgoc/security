'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface MatrixTextProps {
  text: string;
  className?: string;
  delay?: number;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';

export function MatrixText({
  text,
  className = '',
  delay = 0
}: MatrixTextProps) {
  const [displayText, setDisplayText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  useEffect(() => {
    let iteration = 0;
    let interval: NodeJS.Timeout;
    const startAnimation = () => {
      interval = setInterval(() => {
        setDisplayText((prev) =>
        text.
        split('').
        map((char, index) => {
          if (index < iteration) {
            return text[index];
          }
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        }).
        join('')
        );
        if (iteration >= text.length) {
          clearInterval(interval);
          setIsComplete(true);
        }
        iteration += 1 / 3;
      }, 30);
    };
    const timeout = setTimeout(startAnimation, delay * 1000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [text, delay]);
  return (
    <motion.span
      className={`${className} ${isComplete ? '' : 'text-soc-blue'}`}>

      {displayText}
    </motion.span>);
}

