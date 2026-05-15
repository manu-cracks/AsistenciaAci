'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { showToast } from './ui/Toast';

interface NavbarProps {
  role: string;
  username: string;
}

export default function Navbar({ role, username }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isOwner = role === 'OWNER';

  const navItems = [
    { href: '/checkin', label: 'Check-in', icon: '📷', roles: ['OWNER', 'RECEPTIONIST'] },
    { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['OWNER'] },
    { href: '/employees', label: 'Empleados', icon: '👥', roles: ['OWNER'] },
    { href: '/config', label: 'Config', icon: '⚙️', roles: ['OWNER'] },
  ];

  const filteredItems = navItems.filter((item) => item.roles.includes(role));

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      showToast('Sesión cerrada', 'info');
      router.push('/login');
    } catch {
      showToast('Error al cerrar sesión', 'error');
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-20 xl:w-64 min-h-screen bg-[#1a1118]/95 backdrop-blur-lg border-r border-[#3a2a30]/60 p-4 fixed left-0 top-0 z-40">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center shadow-lg shadow-red-900/40">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <span className="hidden xl:block text-lg font-bold text-white tracking-wide">
            Acicalados
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {filteredItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-red-900/40 text-red-300 border border-red-800/50 shadow-lg shadow-red-900/20'
                    : 'text-gray-400 hover:text-white hover:bg-[#2a1f25]'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="hidden xl:block">{item.label}</span>
                {isActive && (
                  <div className="hidden xl:block ml-auto w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-[#3a2a30]/60 pt-4 mt-4">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-800 to-red-950 flex items-center justify-center">
              <span className="text-white text-sm font-bold">
                {username[0]?.toUpperCase()}
              </span>
            </div>
            <div className="hidden xl:block">
              <p className="text-sm font-medium text-gray-200">{username}</p>
              <p className="text-xs text-gray-500">{isOwner ? 'Dueño' : 'Recepción'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-950/30 transition-all"
          >
            <span className="text-lg">🚪</span>
            <span className="hidden xl:block">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-[#1a1118]/95 backdrop-blur-lg border-b border-[#3a2a30]/60 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center">
              <span className="text-white font-bold">A</span>
            </div>
            <span className="text-base font-bold text-white">Acicalados</span>
          </div>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-gray-300 hover:text-white p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <nav className="mt-4 pb-2 space-y-1 animate-fade-in">
            {filteredItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                    isActive
                      ? 'bg-red-900/40 text-red-300 border border-red-800/50'
                      : 'text-gray-400 hover:text-white hover:bg-[#2a1f25]'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-red-400 hover:bg-red-950/30 transition-all"
            >
              <span className="text-lg">🚪</span>
              <span>Cerrar Sesión</span>
            </button>
          </nav>
        )}
      </div>
    </>
  );
}
