'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { showToast } from '@/components/ui/Toast';
import Navbar from '@/components/Navbar';
import EmployeeTable from '@/components/EmployeeTable';
import { RUBROS } from '@/lib/constants';

interface Employee {
  id: string;
  nombre: string;
  apellido: string;
  rubro: string;
  horaEntrada: string;
  horaSalida: string;
  estado: string;
}

const emptyForm: Employee = {
  id: '',
  nombre: '',
  apellido: '',
  rubro: 'Barbería',
  horaEntrada: '09:00',
  horaSalida: '21:00',
  estado: 'Activo',
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Employee>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/employees');
      if (res.ok) {
        const data = await res.json();
        setEmployees(data.employees || []);
      }
    } catch {
      showToast('Error al cargar empleados', 'error');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch('/api/employees', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(data.message, 'success');
        setShowForm(false);
        setEditing(false);
        setForm(emptyForm);
        fetchEmployees();
      } else {
        showToast(data.error, 'error');
      }
    } catch {
      showToast('Error al guardar empleado', 'error');
    }
    setSaving(false);
  };

  const handleEdit = (emp: Employee) => {
    setForm(emp);
    setEditing(true);
    setShowForm(true);
  };

  const handleNew = () => {
    setForm(emptyForm);
    setEditing(false);
    setShowForm(true);
  };

  const generateQRData = (id: string) => {
    return id; // QR content is just the employee ID
  };

  // Filter employees
  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.id.toLowerCase().includes(q) ||
      e.nombre.toLowerCase().includes(q) ||
      e.apellido.toLowerCase().includes(q) ||
      e.rubro.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#12090f]">
      <Navbar role="OWNER" username="admin" />

      <main className="lg:ml-20 xl:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1">
                👥 Empleados
              </h1>
              <p className="text-gray-500 text-sm">
                Gestiona el equipo de trabajo
              </p>
            </div>
            <Button onClick={handleNew}>
              + Nuevo Empleado
            </Button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <Input
              placeholder="Buscar por nombre, ID o rubro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
              className="max-w-md"
            />
          </div>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto animate-success-pop">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-white">
                    {editing ? 'Editar Empleado' : 'Nuevo Empleado'}
                  </h2>
                  <button
                    onClick={() => {
                      setShowForm(false);
                      setEditing(false);
                      setForm(emptyForm);
                    }}
                    className="text-gray-400 hover:text-white transition-colors text-xl"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    label="ID Empleado"
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    disabled={editing}
                    required
                    placeholder="EMP001"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Nombre"
                      value={form.nombre}
                      onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                      required
                      placeholder="Juan"
                    />
                    <Input
                      label="Apellido"
                      value={form.apellido}
                      onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                      required
                      placeholder="Pérez"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">
                      Rubro
                    </label>
                    <select
                      value={form.rubro}
                      onChange={(e) => setForm({ ...form, rubro: e.target.value })}
                      className="w-full bg-[#1a1118] border border-[#3a2a30] rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-red-700/50"
                    >
                      {RUBROS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Hora Entrada"
                      type="time"
                      value={form.horaEntrada}
                      onChange={(e) => setForm({ ...form, horaEntrada: e.target.value })}
                      required
                    />
                    <Input
                      label="Hora Salida"
                      type="time"
                      value={form.horaSalida}
                      onChange={(e) => setForm({ ...form, horaSalida: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">
                      Estado
                    </label>
                    <select
                      value={form.estado}
                      onChange={(e) => setForm({ ...form, estado: e.target.value })}
                      className="w-full bg-[#1a1118] border border-[#3a2a30] rounded-xl px-4 py-2.5 text-gray-200 focus:outline-none focus:ring-2 focus:ring-red-700/50"
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>

                  {/* QR Code Preview */}
                  {form.id && (
                    <div className="bg-[#1a1118] rounded-xl p-4 border border-[#3a2a30]/40">
                      <p className="text-xs text-gray-500 mb-2">
                        Contenido QR para este empleado:
                      </p>
                      <code className="text-sm text-red-300 bg-red-950/30 px-2 py-1 rounded">
                        {generateQRData(form.id)}
                      </code>
                      <p className="text-xs text-gray-600 mt-2">
                        Genera un código QR con este texto usando cualquier generador online
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button type="submit" loading={saving} className="flex-1">
                      {editing ? 'Guardar Cambios' : 'Agregar Empleado'}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setShowForm(false);
                        setEditing(false);
                        setForm(emptyForm);
                      }}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {/* Table */}
          <Card>
            <EmployeeTable
              employees={filtered}
              onEdit={handleEdit}
              loading={loading}
            />
          </Card>
        </div>
      </main>
    </div>
  );
}
