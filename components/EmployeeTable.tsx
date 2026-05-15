'use client';

import React from 'react';
import { Badge } from './ui/Badge';

interface Employee {
  id: string;
  nombre: string;
  apellido: string;
  rubro: string;
  horaEntrada: string;
  horaSalida: string;
  estado: string;
}

interface EmployeeTableProps {
  employees: Employee[];
  onEdit?: (employee: Employee) => void;
  loading?: boolean;
}

export default function EmployeeTable({ employees, onEdit, loading }: EmployeeTableProps) {
  if (loading) {
    return (
      <div className="animate-pulse space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-[#2a1f25] rounded-xl" />
        ))}
      </div>
    );
  }

  if (employees.length === 0) {
    return (
      <div className="text-center py-12">
        <span className="text-4xl">👥</span>
        <p className="text-gray-500 mt-3 text-sm">No hay empleados registrados</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[#3a2a30]/60">
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              ID
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Nombre
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">
              Rubro
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">
              Hora Entrada
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Estado
            </th>
            {onEdit && (
              <th className="text-right py-3 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Acción
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#3a2a30]/30">
          {employees.map((emp) => (
            <tr
              key={emp.id}
              className="hover:bg-[#2a1f25]/50 transition-colors duration-200"
            >
              <td className="py-3 px-4 text-sm text-gray-300 font-mono">
                {emp.id}
              </td>
              <td className="py-3 px-4">
                <div>
                  <p className="text-sm font-medium text-gray-200">
                    {emp.nombre} {emp.apellido}
                  </p>
                  <p className="text-xs text-gray-500 md:hidden">{emp.rubro}</p>
                </div>
              </td>
              <td className="py-3 px-4 text-sm text-gray-400 hidden md:table-cell">
                {emp.rubro}
              </td>
              <td className="py-3 px-4 text-sm text-gray-400 font-mono hidden lg:table-cell">
                {emp.horaEntrada}
              </td>
              <td className="py-3 px-4">
                <Badge variant={emp.estado === 'Activo' ? 'success' : 'danger'}>
                  {emp.estado}
                </Badge>
              </td>
              {onEdit && (
                <td className="py-3 px-4 text-right">
                  <button
                    onClick={() => onEdit(emp)}
                    className="text-red-400 hover:text-red-300 text-sm font-medium transition-colors"
                  >
                    Editar
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
