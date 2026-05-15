import { NextRequest, NextResponse } from 'next/server';
import { findEmployee, findTodayAttendance, registerAttendance, getAllAttendance, registerBulkExit, getConfig } from '@/lib/googleSheets';
import { getNow, formatDate, formatTime, calculateAttendanceStatus } from '@/lib/utils';
import { z } from 'zod';

const attendanceSchema = z.object({
  idEmp: z.string().min(1, 'ID de empleado requerido'),
});

const exitSchema = z.object({
  action: z.literal('bulk_exit'),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Handle bulk exit
    if (body.action === 'bulk_exit') {
      const now = getNow();
      const today = formatDate(now);
      const exitTime = process.env.FIXED_EXIT_TIME || '21:00';
      await registerBulkExit(today, exitTime);
      return NextResponse.json({
        success: true,
        message: 'Salida masiva registrada correctamente',
      });
    }

    // Handle normal check-in
    const parsed = attendanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'ID de empleado inválido', type: 'INVALID_QR' },
        { status: 400 }
      );
    }

    const { idEmp } = parsed.data;

    // 1. Find employee
    const employee = await findEmployee(idEmp);
    if (!employee) {
      return NextResponse.json(
        { error: 'Empleado no encontrado', type: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    // 2. Check employee is active
    if (employee.estado !== 'Activo') {
      return NextResponse.json(
        { error: 'Empleado inactivo', type: 'INACTIVE', employee: `${employee.nombre} ${employee.apellido}` },
        { status: 403 }
      );
    }

    // 3. Check for duplicate today
    const now = getNow();
    const today = formatDate(now);
    const existing = await findTodayAttendance(idEmp, today);
    if (existing) {
      return NextResponse.json(
        {
          error: 'Ya tiene registro hoy',
          type: 'DUPLICATE',
          employee: `${employee.nombre} ${employee.apellido}`,
          time: existing.horaEnReal,
          status: existing.estadoEn,
        },
        { status: 409 }
      );
    }

    // 4. Calculate attendance status
    const currentTime = formatTime(now);
    const config = await getConfig();
    const status = calculateAttendanceStatus(
      employee.horaEntrada,
      currentTime,
      config.toleranciaMin
    );

    // 5. Register attendance
    const record = {
      fecha: today,
      idEmp,
      horaEnReal: currentTime,
      estadoEn: status,
      horaSaReal: '',
      observaciones: status === 'Tardanza'
        ? `Tardanza de ${calculateMinutesLate(employee.horaEntrada, currentTime)} min`
        : '',
    };

    await registerAttendance(record);

    return NextResponse.json({
      success: true,
      employee: `${employee.nombre} ${employee.apellido}`,
      rubro: employee.rubro,
      time: currentTime,
      status,
      expectedTime: employee.horaEntrada,
      message: status === 'A_tiempo'
        ? '¡Registro exitoso! A tiempo ✅'
        : `Tardanza registrada ⚠️`,
    });
  } catch (error) {
    console.error('Attendance error:', error);
    return NextResponse.json(
      { error: 'Error al registrar asistencia', type: 'SERVER_ERROR' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const now = getNow();
    const today = formatDate(now);
    const allRecords = await getAllAttendance();
    const todayRecords = allRecords.filter((r) => r.fecha === today);

    return NextResponse.json({
      success: true,
      date: today,
      records: todayRecords,
      total: todayRecords.length,
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    return NextResponse.json(
      { error: 'Error al obtener registros' },
      { status: 500 }
    );
  }
}

function calculateMinutesLate(expected: string, actual: string): number {
  const [eh, em] = expected.split(':').map(Number);
  const [ah, am] = actual.split(':').map(Number);
  return (ah * 60 + am) - (eh * 60 + em);
}
