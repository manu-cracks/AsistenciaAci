'use client';

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  className?: string;
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  const variants = {
    success: 'bg-emerald-900/50 text-emerald-300 border-emerald-700/50',
    warning: 'bg-amber-900/50 text-amber-300 border-amber-700/50',
    danger: 'bg-red-900/50 text-red-300 border-red-700/50',
    info: 'bg-blue-900/50 text-blue-300 border-blue-700/50',
    neutral: 'bg-gray-800/50 text-gray-300 border-gray-600/50',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
