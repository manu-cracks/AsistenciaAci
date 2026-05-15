'use client';

import React, { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { showToast } from '@/components/ui/Toast';
import Navbar from '@/components/Navbar';

// Dynamic import to avoid SSR issues with html5-qrcode
const QRScanner = dynamic(() => import('@/components/QRScanner'), {
  ssr: false,
  loading: () => (
    <div className="w-full max-w-md aspect-square rounded-2xl bg-[#1a1118] border-2 border-[#3a2a30] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-2 border-red-500 border-t-transparent rounded-full mx-auto mb-3" />
        <p className="text-gray-500 text-sm">Cargando cámara...</p>
      </div>
    </div>
  ),
});

interface ScanResult {
  type: 'success' | 'warning' | 'error';
  employee: string;
  status: string;
  time: string;
  message: string;
  rubro?: string;
}

interface TodayRecord {
  idEmp: string;
  horaEnReal: string;
  estadoEn: string;
  fecha: string;
}

export default function CheckinPage() {
  const [scanPaused, setScanPaused] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [manualId, setManualId] = useState('');
  const [manualLoading, setManualLoading] = useState(false);
  const [todayRecords, setTodayRecords] = useState<TodayRecord[]>([]);
  const [role, setRole] = useState('RECEPTIONIST');
  const [username, setUsername] = useState('');

  // Load session info from cookie (client-side detection)
  useEffect(() => {
    // We'll infer role from what nav items are accessible
    // The actual role check happens server-side via middleware
    fetchTodayRecords();
    
    // Try to detect role from a quick session check
    const checkSession = async () => {
      try {
        const res = await fetch('/api/config');
        if (res.ok) {
          setRole('OWNER');
          setUsername('admin');
        } else if (res.status === 403) {
          setRole('RECEPTIONIST');
          setUsername('recepcion');
        }
      } catch {
        setRole('RECEPTIONIST');
        setUsername('recepcion');
      }
    };
    checkSession();
  }, []);

  const fetchTodayRecords = async () => {
    try {
      const res = await fetch('/api/attendance');
      if (res.ok) {
        const data = await res.json();
        setTodayRecords(data.records || []);
      }
    } catch {
      console.error('Error fetching today records');
    }
  };

  const processAttendance = useCallback(async (idEmp: string) => {
    setScanPaused(true);
    setResult(null);

    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idEmp: idEmp.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        let resultType: ScanResult['type'] = 'error';
        let message = data.error;

        if (data.type === 'DUPLICATE') {
          resultType = 'warning';
          message = `Ya registrado hoy a las ${data.time}`;
        }

        setResult({
          type: resultType,
          employee: data.employee || idEmp,
          status: data.status || data.type || 'Error',
          time: data.time || '',
          message,
        });

        // Play error sound
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVoGAAAA');
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch {}

        if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      } else {
        const resultType: ScanResult['type'] = data.status === 'A_tiempo' ? 'success' : 'warning';

        setResult({
          type: resultType,
          employee: data.employee,
          status: data.status,
          time: data.time,
          message: data.message,
          rubro: data.rubro,
        });

        showToast(data.message, resultType === 'success' ? 'success' : 'warning');

        // Play success beep
        try {
          const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVoGAAAA');
          audio.volume = 0.5;
          audio.play().catch(() => {});
        } catch {}

        if ('vibrate' in navigator) navigator.vibrate(200);
        fetchTodayRecords();
      }
    } catch {
      setResult({
        type: 'error',
        employee: idEmp,
        status: 'Error',
        time: '',
        message: 'Error de conexión. Verifica tu red.',
      });
    }

    // Auto-resume after 3 seconds
    setTimeout(() => {
      setScanPaused(false);
      setResult(null);
    }, 4000);
  }, []);

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    setManualLoading(true);
    await processAttendance(manualId.trim());
    setManualId('');
    setManualLoading(false);
  };

  const handleBulkExit = async () => {
    if (!confirm('¿Registrar salida masiva para todos los empleados de hoy?')) return;
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'bulk_exit' }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message, 'success');
        fetchTodayRecords();
      } else {
        showToast(data.error, 'error');
      }
    } catch {
      showToast('Error al registrar salida masiva', 'error');
    }
  };

  const resultColors = {
    success: 'border-emerald-500 bg-emerald-950/80',
    warning: 'border-amber-500 bg-amber-950/80',
    error: 'border-red-500 bg-red-950/80',
  };

  const resultIcons = {
    success: '✅',
    warning: '⚠️',
    error: '❌',
  };

  return (
    <div className="min-h-screen bg-[#12090f]">
      <Navbar role={role} username={username} />

      <main className="lg:ml-20 xl:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
              📷 Check-in
            </h1>
            <p className="text-gray-500 text-sm">
              Escanea el código QR del empleado para registrar su asistencia
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Scanner */}
            <div className="flex flex-col items-center gap-6">
              <QRScanner onScan={processAttendance} paused={scanPaused} />

              {/* Scan Result Overlay */}
              {result && (
                <div
                  className={`w-full max-w-md border-2 rounded-2xl p-6 text-center animate-success-pop ${
                    resultColors[result.type]
                  }`}
                >
                  <span className="text-5xl block mb-3">
                    {resultIcons[result.type]}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-1">
                    {result.employee}
                  </h3>
                  {result.rubro && (
                    <p className="text-gray-400 text-sm mb-2">{result.rubro}</p>
                  )}
                  <p className="text-lg text-gray-200 mb-1">{result.message}</p>
                  {result.time && (
                    <p className="text-gray-400 text-sm font-mono">
                      Hora: {result.time}
                    </p>
                  )}
                  {result.status && result.type !== 'error' && (
                    <Badge
                      variant={result.status === 'A_tiempo' ? 'success' : 'warning'}
                      className="mt-3"
                    >
                      {result.status === 'A_tiempo' ? 'A Tiempo' : 'Tardanza'}
                    </Badge>
                  )}
                </div>
              )}

              {/* Manual Input */}
              <Card className="w-full max-w-md">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">
                  Ingreso Manual
                </h3>
                <form onSubmit={handleManualSubmit} className="flex gap-2">
                  <Input
                    placeholder="ID del empleado"
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="submit"
                    loading={manualLoading}
                    size="md"
                  >
                    Registrar
                  </Button>
                </form>
              </Card>

              {/* Bulk Exit (Owner only) */}
              {role === 'OWNER' && (
                <Button
                  variant="secondary"
                  onClick={handleBulkExit}
                  className="w-full max-w-md"
                >
                  🚪 Registrar Salida Masiva
                </Button>
              )}
            </div>

            {/* Right: Today's Records */}
            <Card className="h-fit">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-300">
                  Registros de Hoy
                </h3>
                <Badge variant="info">{todayRecords.length} registros</Badge>
              </div>

              {todayRecords.length === 0 ? (
                <div className="text-center py-8">
                  <span className="text-3xl">📋</span>
                  <p className="text-gray-500 mt-2 text-sm">
                    No hay registros aún
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {todayRecords.map((record, i) => (
                    <div
                      key={`${record.idEmp}-${i}`}
                      className="flex items-center justify-between bg-[#1a1118] rounded-xl px-4 py-3 border border-[#3a2a30]/40"
                    >
                      <div>
                        <p className="text-sm text-gray-200 font-medium">
                          {record.idEmp}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">
                          {record.horaEnReal}
                        </p>
                      </div>
                      <Badge
                        variant={
                          record.estadoEn === 'A_tiempo' ? 'success' : 'warning'
                        }
                      >
                        {record.estadoEn === 'A_tiempo' ? 'A Tiempo' : 'Tardanza'}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
