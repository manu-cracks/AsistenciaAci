import { NextRequest, NextResponse } from 'next/server';
import { getAllEmployees, addEmployee, updateEmployee, getEmployeeRowIndex } from '@/lib/googleSheets';
import { z } from 'zod';

const employeeSchema = z.object({
  id: z.string().min(1, 'ID requerido'),
  nombre: z.string().min(1, 'Nombre requerido'),
  apellido: z.string().min(1, 'Apellido requerido'),
  rubro: z.string().min(1, 'Rubro requerido'),
  horaEntrada: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm'),
  horaSalida: z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:mm'),
  estado: z.enum(['Activo', 'Inactivo']),
});

export async function GET() {
  try {
    const employees = await getAllEmployees();
    return NextResponse.json({ success: true, employees });
  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json(
      { error: 'Error al obtener empleados' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = employeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Check for duplicate ID
    const existing = await getAllEmployees();
    if (existing.some((e) => e.id === parsed.data.id)) {
      return NextResponse.json(
        { error: 'Ya existe un empleado con ese ID' },
        { status: 409 }
      );
    }

    await addEmployee(parsed.data);
    return NextResponse.json({ success: true, message: 'Empleado agregado' });
  } catch (error) {
    console.error('Add employee error:', error);
    return NextResponse.json(
      { error: 'Error al agregar empleado' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = employeeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const rowIndex = await getEmployeeRowIndex(parsed.data.id);
    if (rowIndex === -1) {
      return NextResponse.json(
        { error: 'Empleado no encontrado' },
        { status: 404 }
      );
    }

    await updateEmployee(rowIndex, parsed.data);
    return NextResponse.json({ success: true, message: 'Empleado actualizado' });
  } catch (error) {
    console.error('Update employee error:', error);
    return NextResponse.json(
      { error: 'Error al actualizar empleado' },
      { status: 500 }
    );
  }
}
