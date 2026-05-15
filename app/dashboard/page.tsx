'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { showToast } from '@/components/ui/Toast';
import Navbar from '@/components/Navbar';
import DateFilter from '@/components/DateFilter';
import * as XLSX from 'xlsx';

const DashboardCharts = dynamic(() => import('@/components/DashboardCharts'), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-[#221a20]/80 rounded-2xl h-[340px] animate-pulse" />
      ))}
    </div>
  ),
});

interface ReportData {
  totalRecords: number;
  onTime: number;
  late: number;
  punctualityRate: number;
  byEmployee: Record<string, { name: string; onTime: number; late: number; total: number }>;
  byDate: Record<string, { onTime: number; late: number; total: number }>;
}

interface AttendanceRecord {
  fecha: string;
  idEmp: string;
  horaEnReal: string;
  estadoEn: string;
  horaSaReal: string;
  observaciones: string;
}

export default function DashboardPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('day');
  const [rubro, setRubro] = useState('Todos');
  const [report, setReport] = useState<ReportData | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Get the date range based on period
      const now = new Date();
      let start = '', end = '';
      
      const pad = (n: number) => n.toString().padStart(2, '0');
      const formatDateStr = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
      
      end = formatDateStr(now);
      
      switch (period) {
        case 'day':
          start = end;
          break;
        case 'week': {
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay() + 1);
          start = formatDateStr(weekStart);
          break;
        }
        case 'month': {
          const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
          start = formatDateStr(monthStart);
          break;
        }
        case 'year': {
          const yearStart = new Date(now.getFullYear(), 0, 1);
          start = formatDateStr(yearStart);
          break;
        }
      }

      const params = new URLSearchParams({
        type: 'report',
        start,
        end,
        rubro,
      });

      const res = await fetch(`/api/config?${params}`);
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
      }

      // Also get raw attendance for table
      const attRes = await fetch('/api/attendance');
      if (attRes.ok) {
        const attData = await attRes.json();
        setRecords(attData.records || []);
      }
    } catch {
      showToast('Error al cargar datos', 'error');
    }
    setLoading(false);
  }, [period, rubro]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleExportExcel = () => {
    if (!records.length) {
      showToast('No hay datos para exportar', 'warning');
      return;
    }

    const wsData = records.map((r) => ({
      Fecha: r.fecha,
      'ID Empleado': r.idEmp,
      'Hora Entrada': r.horaEnReal,
      Estado: r.estadoEn,
      'Hora Salida': r.horaSaReal,
      Observaciones: r.observaciones,
    }));

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Asistencia');
    XLSX.writeFile(wb, `asistencia_${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast('Archivo Excel exportado', 'success');
  };

  // Paginated records
  const paginatedRecords = records.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );
  const totalPages = Math.ceil(records.length / pageSize);

  return (
    <div className="min-h-screen bg-[#12090f]">
      <Navbar role="OWNER" username="admin" />

      <main className="lg:ml-20 xl:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
                📊 Dashboard
              </h1>
              <p className="text-gray-500 text-sm">
                Estadísticas y análisis de asistencia
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={fetchData} size="sm">
                🔄 Actualizar
              </Button>
              <Button variant="primary" onClick={handleExportExcel} size="sm">
                📥 Exportar Excel
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <DateFilter
              period={period}
              rubro={rubro}
              onPeriodChange={setPeriod}
              onRubroChange={setRubro}
            />
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card hover glow>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-900/40 flex items-center justify-center">
                  <span className="text-2xl">👥</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Total</p>
                  <p className="text-2xl font-bold text-white">
                    {loading ? '—' : report?.totalRecords || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card hover glow>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-900/40 flex items-center justify-center">
                  <span className="text-2xl">✅</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">A Tiempo</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {loading ? '—' : report?.onTime || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card hover glow>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-900/40 flex items-center justify-center">
                  <span className="text-2xl">⚠️</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Tardanzas</p>
                  <p className="text-2xl font-bold text-amber-400">
                    {loading ? '—' : report?.late || 0}
                  </p>
                </div>
              </div>
            </Card>

            <Card hover glow>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-red-900/40 flex items-center justify-center">
                  <span className="text-2xl">📈</span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Puntualidad</p>
                  <p className="text-2xl font-bold text-red-300">
                    {loading ? '—' : `${report?.punctualityRate || 0}%`}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Charts */}
          {report && !loading && (
            <div className="mb-8">
              <DashboardCharts
                byEmployee={report.byEmployee}
                byDate={report.byDate}
                onTime={report.onTime}
                late={report.late}
              />
            </div>
          )}

          {loading && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className={`bg-[#221a20]/80 rounded-2xl h-[340px] animate-pulse ${
                    i === 3 ? 'lg:col-span-2' : ''
                  }`}
                />
              ))}
            </div>
          )}

          {/* Attendance Table */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300">
                Registros del Día
              </h3>
              <Badge variant="info">{records.length} registros</Badge>
            </div>

            {records.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#3a2a30]/60">
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase">
                          Fecha
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase">
                          ID Emp
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase">
                          Hora Entrada
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase">
                          Estado
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase hidden md:table-cell">
                          Hora Salida
                        </th>
                        <th className="text-left py-3 px-4 text-xs font-semibold text-gray-400 uppercase hidden lg:table-cell">
                          Observaciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#3a2a30]/30">
                      {paginatedRecords.map((record, i) => (
                        <tr
                          key={`${record.idEmp}-${record.fecha}-${i}`}
                          className="hover:bg-[#2a1f25]/50 transition-colors"
                        >
                          <td className="py-3 px-4 text-sm text-gray-300 font-mono">
                            {record.fecha}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-200 font-medium">
                            {record.idEmp}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-300 font-mono">
                            {record.horaEnReal}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={
                                record.estadoEn === 'A_tiempo' ? 'success' : 'warning'
                              }
                            >
                              {record.estadoEn === 'A_tiempo' ? 'A Tiempo' : 'Tardanza'}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-400 font-mono hidden md:table-cell">
                            {record.horaSaReal || '—'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500 hidden lg:table-cell">
                            {record.observaciones || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#3a2a30]/40">
                    <p className="text-xs text-gray-500">
                      Página {currentPage} de {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                      >
                        ← Anterior
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                      >
                        Siguiente →
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-10">
                <span className="text-3xl">📋</span>
                <p className="text-gray-500 mt-2 text-sm">
                  No hay registros para el período seleccionado
                </p>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
