'use client';

import React from 'react';
import { RUBROS } from '@/lib/constants';

interface DateFilterProps {
  period: 'day' | 'week' | 'month' | 'year';
  rubro: string;
  onPeriodChange: (period: 'day' | 'week' | 'month' | 'year') => void;
  onRubroChange: (rubro: string) => void;
}

export default function DateFilter({
  period,
  rubro,
  onPeriodChange,
  onRubroChange,
}: DateFilterProps) {
  const periods = [
    { value: 'day', label: 'Hoy' },
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
    { value: 'year', label: 'Año' },
  ] as const;

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
      {/* Period Filter */}
      <div className="flex bg-[#1a1118] rounded-xl border border-[#3a2a30]/60 p-1">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => onPeriodChange(p.value)}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 ${
              period === p.value
                ? 'bg-red-900/60 text-red-300 shadow-md'
                : 'text-gray-400 hover:text-gray-200 hover:bg-[#2a1f25]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Rubro Filter */}
      <select
        value={rubro}
        onChange={(e) => onRubroChange(e.target.value)}
        className="bg-[#1a1118] border border-[#3a2a30]/60 rounded-xl px-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:ring-2 focus:ring-red-700/50 transition-all cursor-pointer"
      >
        <option value="Todos">Todos los rubros</option>
        {RUBROS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
    </div>
  );
}
