import { NextRequest, NextResponse } from 'next/server';
import { getConfig, updateConfig, getReport } from '@/lib/googleSheets';
import { z } from 'zod';

const configSchema = z.object({
  toleranciaMin: z.number().min(0).max(60).optional(),
  horaSaGlobal: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  zonaHoraria: z.string().optional(),
  modoMantenimiento: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    if (type === 'report') {
      const startDate = searchParams.get('start') || undefined;
      const endDate = searchParams.get('end') || undefined;
      const rubro = searchParams.get('rubro') || undefined;
      const report = await getReport(startDate, endDate, rubro);
      return NextResponse.json({ success: true, report });
    }

    const config = await getConfig();
    return NextResponse.json({ success: true, config });
  } catch (error) {
    console.error('Get config error:', error);
    return NextResponse.json(
      { error: 'Error al obtener configuración' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = configSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Datos inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await updateConfig(parsed.data);
    return NextResponse.json({ success: true, message: 'Configuración actualizada' });
  } catch (error) {
    console.error('Update config error:', error);
    return NextResponse.json(
      { error: 'Error al actualizar configuración' },
      { status: 500 }
    );
  }
}
