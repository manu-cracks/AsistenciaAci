'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { showToast } from '@/components/ui/Toast';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Error al iniciar sesión');
        setLoading(false);
        return;
      }

      showToast(`Bienvenido, ${data.username}`, 'success');

      if (data.role === 'OWNER') {
        router.push('/dashboard');
      } else {
        router.push('/checkin');
      }
    } catch {
      setError('Error de conexión. Verifica tu red.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#12090f] px-4">
      {/* Background gradient effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-900/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-red-950/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-red-700 to-red-950 flex items-center justify-center shadow-2xl shadow-red-900/40 mb-5">
            <span className="text-3xl text-white font-bold">A</span>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Acicalados
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            Sistema de Asistencia · Spa & Barbería
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-[#1a1118]/90 backdrop-blur-xl border border-[#3a2a30]/60 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-lg font-semibold text-gray-200 mb-6">
            Iniciar Sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Usuario"
              type="text"
              placeholder="Ingresa tu usuario"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              }
              autoComplete="username"
              required
            />

            <Input
              label="Contraseña"
              type="password"
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              autoComplete="current-password"
              required
            />

            {error && (
              <div className="bg-red-950/60 border border-red-800/50 rounded-xl px-4 py-3 animate-fade-in">
                <p className="text-red-300 text-sm text-center">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              size="lg"
            >
              Ingresar al Sistema
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#3a2a30]/40">
            <p className="text-xs text-gray-600 text-center">
              Contacta al administrador si no puedes acceder
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-700 mt-6">
          © {new Date().getFullYear()} Acicalados · Todos los derechos reservados
        </p>
      </div>
    </div>
  );
}
