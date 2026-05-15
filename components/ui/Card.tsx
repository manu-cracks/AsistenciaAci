'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

export function Card({ children, className = '', hover = false, glow = false }: CardProps) {
  return (
    <div
      className={`bg-[#221a20]/80 backdrop-blur-md border border-[#3a2a30]/60 rounded-2xl p-6 shadow-xl ${
        hover ? 'hover:border-red-800/50 hover:shadow-red-900/10 transition-all duration-300' : ''
      } ${glow ? 'shadow-red-900/20' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
