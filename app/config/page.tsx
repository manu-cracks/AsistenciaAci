'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { showToast } from '@/components/ui/Toast';
import Navbar from '@/components/Navbar';

interface SystemConfig {
  toleranciaMin: number;
  horaSaGlobal: string;
  zonaHoraria: string;
  modoMantenimiento: boolean;
}

export default function ConfigPage() {
  const [config, setConfig] = useState<SystemConfig>({
    toleranciaMin: 5,
    horaSaGlobal: '21:00',
    zonaHoraria: 'America/Lima',
    modoMantenimiento: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data.config);
      }
    } catch {
      showToast('Error al cargar configuración', 'error');
    }
    setLoading(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      if (res.ok) {
        showToast('Configuración guardada', 'success');
      } else {
        const data = await res.json();
        showToast(data.error || 'Error al guardar', 'error');
      }
    } catch {
      showToast('Error de conexión', 'error');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#12090f]">
        <Navbar role="OWNER" username="admin" />
        <main className="lg:ml-20 xl:ml-64 pt-16 lg:pt-0 min-h-screen">
          <div className="p-4 lg:p-8 max-w-4xl mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-10 bg-[#221a20] rounded-xl w-48" />
              <div className="h-64 bg-[#221a20] rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#12090f]">
      <Navbar role="OWNER" username="admin" />

      <main className="lg:ml-20 xl:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
              ⚙️ Configuración
            </h1>
            <p className="text-gray-500 text-sm">
              Ajustes del sistema de asistencia
            </p>
          </div>

          <div className="space-y-6">
            {/* Tolerance */}
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-amber-900/40 flex items-center justify-center shrink-0">
                  <span className="text-2xl">⏱️</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-200 mb-1">
                    Tolerancia de Entrada
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Minutos de gracia antes de marcar tardanza
                  </p>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={config.toleranciaMin}
                      onChange={(e) =>
                        setConfig({ ...config, toleranciaMin: parseInt(e.target.value) })
                      }
                      className="flex-1 h-2 bg-[#3a2a30] rounded-lg appearance-none cursor-pointer accent-red-600"
                    />
                    <div className="bg-[#1a1118] border border-[#3a2a30] rounded-xl px-4 py-2 min-w-[80px] text-center">
                      <span className="text-lg font-bold text-white">
                        {config.toleranciaMin}
                      </span>
                      <span className="text-xs text-gray-500 ml-1">min</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Exit Time */}
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-900/40 flex items-center justify-center shrink-0">
                  <span className="text-2xl">🕘</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-200 mb-1">
                    Hora de Salida Global
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Hora fija para registrar la salida automática
                  </p>
                  <Input
                    type="time"
                    value={config.horaSaGlobal}
                    onChange={(e) =>
                      setConfig({ ...config, horaSaGlobal: e.target.value })
                    }
                    className="max-w-xs"
                  />
                </div>
              </div>
            </Card>

            {/* Timezone */}
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-900/40 flex items-center justify-center shrink-0">
                  <span className="text-2xl">🌍</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-200 mb-1">
                    Zona Horaria
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Zona horaria para los cálculos de asistencia
                  </p>
                  <select
                    value={config.zonaHoraria}
                    onChange={(e) =>
                      setConfig({ ...config, zonaHoraria: e.target.value })
                    }
                    className="bg-[#1a1118] border border-[#3a2a30] rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-red-700/50 max-w-xs"
                  >
                    <option value="America/Lima">America/Lima (UTC-5)</option>
                    <option value="America/Bogota">America/Bogota (UTC-5)</option>
                    <option value="America/Mexico_City">America/México (UTC-6)</option>
                    <option value="America/Santiago">America/Santiago (UTC-4)</option>
                    <option value="America/Buenos_Aires">America/Buenos Aires (UTC-3)</option>
                    <option value="America/Sao_Paulo">America/São Paulo (UTC-3)</option>
                  </select>
                </div>
              </div>
            </Card>

            {/* Maintenance Mode */}
            <Card hover>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-red-900/40 flex items-center justify-center shrink-0">
                  <span className="text-2xl">🔧</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-200 mb-1">
                    Modo Mantenimiento
                  </h3>
                  <p className="text-xs text-gray-500 mb-4">
                    Deshabilita el registro de asistencia temporalmente
                  </p>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={config.modoMantenimiento}
                        onChange={(e) =>
                          setConfig({ ...config, modoMantenimiento: e.target.checked })
                        }
                        className="sr-only"
                      />
                      <div
                        className={`w-12 h-7 rounded-full transition-colors duration-300 ${
                          config.modoMantenimiento ? 'bg-red-600' : 'bg-[#3a2a30]'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform duration-300 mt-1 ${
                            config.modoMantenimiento ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </div>
                    </div>
                    <span className="text-sm text-gray-300">
                      {config.modoMantenimiento ? 'Activo' : 'Inactivo'}
                    </span>
                  </label>
                </div>
              </div>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
              <Button onClick={handleSave} loading={saving} size="lg">
                💾 Guardar Configuración
              </Button>
            </div>

            {/* Info Box */}
            <div className="bg-[#1a1118] border border-[#3a2a30]/40 rounded-2xl p-5">
              <h4 className="text-sm font-semibold text-gray-300 mb-3">
                ℹ️ Información del Sistema
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500">Versión:</span>
                  <span className="text-gray-300">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Base de Datos:</span>
                  <span className="text-gray-300">Google Sheets</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Hora Salida (.env):</span>
                  <span className="text-gray-300 font-mono">
                    {process.env.NEXT_PUBLIC_TIMEZONE || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Framework:</span>
                  <span className="text-gray-300">Next.js 14+</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
