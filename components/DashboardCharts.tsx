'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';

interface ByEmployeeData {
  name: string;
  onTime: number;
  late: number;
  total: number;
}

interface ByDateData {
  date: string;
  onTime: number;
  late: number;
  total: number;
}

interface DashboardChartsProps {
  byEmployee: Record<string, { name: string; onTime: number; late: number; total: number }>;
  byDate: Record<string, { onTime: number; late: number; total: number }>;
  onTime: number;
  late: number;
}

const COLORS = {
  onTime: '#10b981',
  late: '#ef4444',
  accent: '#dc2626',
  grid: '#3a2a30',
  text: '#9ca3af',
};

export default function DashboardCharts({
  byEmployee,
  byDate,
  onTime,
  late,
}: DashboardChartsProps) {
  // Employee bar chart data
  const employeeData: ByEmployeeData[] = Object.values(byEmployee).map((emp) => ({
    name: emp.name.split(' ')[0] || emp.name, // Use first name only for readability
    onTime: emp.onTime,
    late: emp.late,
    total: emp.total,
  }));

  // Date line chart data
  const dateData: ByDateData[] = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, data]) => ({
      date: date.substring(0, 5), // dd/MM only
      onTime: data.onTime,
      late: data.late,
      total: data.total,
    }));

  // Pie chart data
  const pieData = [
    { name: 'A tiempo', value: onTime, color: COLORS.onTime },
    { name: 'Tardanza', value: late, color: COLORS.late },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload) return null;
    return (
      <div className="bg-[#1a1118] border border-[#3a2a30] rounded-lg p-3 shadow-xl">
        <p className="text-gray-300 text-sm font-medium mb-1">{label}</p>
        {payload.map((item: any, index: number) => (
          <p key={index} className="text-xs" style={{ color: item.color }}>
            {item.name}: {item.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Employee Bar Chart */}
      <div className="bg-[#221a20]/80 backdrop-blur-md border border-[#3a2a30]/60 rounded-2xl p-5">
        <h3 className="text-gray-200 font-semibold mb-4 text-sm">
          Asistencia por Empleado
        </h3>
        {employeeData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={employeeData} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} opacity={0.3} />
              <XAxis
                dataKey="name"
                stroke={COLORS.text}
                tick={{ fill: COLORS.text, fontSize: 11 }}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis stroke={COLORS.text} tick={{ fill: COLORS.text, fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="onTime" name="A tiempo" fill={COLORS.onTime} radius={[4, 4, 0, 0]} />
              <Bar dataKey="late" name="Tardanza" fill={COLORS.late} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-gray-500 text-sm">
            No hay datos para mostrar
          </div>
        )}
      </div>

      {/* Trend Line Chart */}
      <div className="bg-[#221a20]/80 backdrop-blur-md border border-[#3a2a30]/60 rounded-2xl p-5">
        <h3 className="text-gray-200 font-semibold mb-4 text-sm">
          Tendencia Diaria
        </h3>
        {dateData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={dateData}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} opacity={0.3} />
              <XAxis
                dataKey="date"
                stroke={COLORS.text}
                tick={{ fill: COLORS.text, fontSize: 11 }}
              />
              <YAxis stroke={COLORS.text} tick={{ fill: COLORS.text, fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                wrapperStyle={{ color: COLORS.text, fontSize: 12 }}
              />
              <Line
                type="monotone"
                dataKey="onTime"
                name="A tiempo"
                stroke={COLORS.onTime}
                strokeWidth={2}
                dot={{ fill: COLORS.onTime, r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="late"
                name="Tardanza"
                stroke={COLORS.late}
                strokeWidth={2}
                dot={{ fill: COLORS.late, r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-gray-500 text-sm">
            No hay datos para mostrar
          </div>
        )}
      </div>

      {/* Pie Chart */}
      <div className="bg-[#221a20]/80 backdrop-blur-md border border-[#3a2a30]/60 rounded-2xl p-5 lg:col-span-2 flex flex-col items-center">
        <h3 className="text-gray-200 font-semibold mb-4 text-sm self-start">
          Distribución de Estados
        </h3>
        {onTime + late > 0 ? (
          <div className="flex flex-col md:flex-row items-center gap-8">
            <ResponsiveContainer width={250} height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip />}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-3">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="text-gray-300 text-sm">{entry.name}</span>
                  <span className="text-white font-bold text-lg">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="h-[250px] flex items-center justify-center text-gray-500 text-sm">
            No hay datos para mostrar
          </div>
        )}
      </div>
    </div>
  );
}
