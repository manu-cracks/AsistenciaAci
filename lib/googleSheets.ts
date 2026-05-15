import { google, sheets_v4 } from 'googleapis';
import { SHEET_RANGES } from './constants';

// Singleton pattern for Google Sheets client
let sheetsInstance: sheets_v4.Sheets | null = null;

function getSheets(): sheets_v4.Sheets {
  if (sheetsInstance) return sheetsInstance;

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      project_id: process.env.GOOGLE_PROJECT_ID,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  sheetsInstance = google.sheets({ version: 'v4', auth });
  return sheetsInstance;
}

function getSpreadsheetId(): string {
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) throw new Error('GOOGLE_SHEET_ID not configured');
  return id;
}

// ==========================================
// GENERIC OPERATIONS
// ==========================================

export async function readSheet(range: string): Promise<string[][]> {
  const sheets = getSheets();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: getSpreadsheetId(),
    range,
  });
  return (res.data.values as string[][]) || [];
}

export async function appendToSheet(range: string, values: string[][]): Promise<void> {
  const sheets = getSheets();
  await sheets.spreadsheets.values.append({
    spreadsheetId: getSpreadsheetId(),
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  });
}

export async function updateSheet(range: string, values: string[][]): Promise<void> {
  const sheets = getSheets();
  await sheets.spreadsheets.values.update({
    spreadsheetId: getSpreadsheetId(),
    range,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values },
  });
}

// ==========================================
// EMPLOYEE OPERATIONS
// ==========================================

export interface Employee {
  id: string;
  nombre: string;
  apellido: string;
  rubro: string;
  horaEntrada: string;
  horaSalida: string;
  estado: string;
  qrVisual: string;
}

export async function getAllEmployees(): Promise<Employee[]> {
  const rows = await readSheet(SHEET_RANGES.EMPLEADOS_DATA);
  return rows.map((row) => ({
    id: row[0] || '',
    nombre: row[1] || '',
    apellido: row[2] || '',
    rubro: row[3] || '',
    horaEntrada: row[4] || '',
    horaSalida: row[5] || '',
    estado: row[6] || 'Activo',
    qrVisual: row[7] || '',
  }));
}

export async function findEmployee(idEmp: string): Promise<Employee | null> {
  const employees = await getAllEmployees();
  return employees.find((e) => e.id === idEmp) || null;
}

export async function addEmployee(emp: Omit<Employee, 'qrVisual'>): Promise<void> {
  await appendToSheet(SHEET_RANGES.EMPLEADOS_DATA, [
    [emp.id, emp.nombre, emp.apellido, emp.rubro, emp.horaEntrada, emp.horaSalida, emp.estado, ''],
  ]);
}

export async function updateEmployee(rowIndex: number, emp: Omit<Employee, 'qrVisual'>): Promise<void> {
  const range = `Empleados!A${rowIndex + 2}:G${rowIndex + 2}`;
  await updateSheet(range, [
    [emp.id, emp.nombre, emp.apellido, emp.rubro, emp.horaEntrada, emp.horaSalida, emp.estado],
  ]);
}

export async function getEmployeeRowIndex(idEmp: string): Promise<number> {
  const employees = await getAllEmployees();
  return employees.findIndex((e) => e.id === idEmp);
}

// ==========================================
// ATTENDANCE OPERATIONS
// ==========================================

export interface AttendanceRecord {
  fecha: string;
  idEmp: string;
  horaEnReal: string;
  estadoEn: string;
  horaSaReal: string;
  observaciones: string;
}

export async function getAllAttendance(): Promise<AttendanceRecord[]> {
  const rows = await readSheet(SHEET_RANGES.ASISTENCIA_DATA);
  return rows.map((row) => ({
    fecha: row[0] || '',
    idEmp: row[1] || '',
    horaEnReal: row[2] || '',
    estadoEn: row[3] || '',
    horaSaReal: row[4] || '',
    observaciones: row[5] || '',
  }));
}

export async function findTodayAttendance(idEmp: string, today: string): Promise<AttendanceRecord | null> {
  const records = await getAllAttendance();
  return records.find((r) => r.idEmp === idEmp && r.fecha === today) || null;
}

export async function registerAttendance(record: AttendanceRecord): Promise<void> {
  await appendToSheet(SHEET_RANGES.ASISTENCIA_DATA, [
    [record.fecha, record.idEmp, record.horaEnReal, record.estadoEn, record.horaSaReal, record.observaciones],
  ]);
}

export async function registerBulkExit(today: string, exitTime: string): Promise<void> {
  const allAttendance = await getAllAttendance();
  const rows = await readSheet(SHEET_RANGES.ASISTENCIA_DATA);
  
  for (let i = 0; i < rows.length; i++) {
    if (allAttendance[i]?.fecha === today && !allAttendance[i]?.horaSaReal) {
      const range = `Asistencia!E${i + 2}`;
      await updateSheet(range, [[exitTime]]);
    }
  }
}

// ==========================================
// CONFIG OPERATIONS
// ==========================================

export interface SystemConfig {
  toleranciaMin: number;
  horaSaGlobal: string;
  zonaHoraria: string;
  modoMantenimiento: boolean;
}

export async function getConfig(): Promise<SystemConfig> {
  const rows = await readSheet(SHEET_RANGES.CONFIG_DATA);
  if (!rows.length || !rows[0].length) {
    return {
      toleranciaMin: parseInt(process.env.DEFAULT_TOLERANCE_MIN || '5'),
      horaSaGlobal: process.env.FIXED_EXIT_TIME || '21:00',
      zonaHoraria: process.env.NEXT_PUBLIC_TIMEZONE || 'America/Lima',
      modoMantenimiento: false,
    };
  }
  const row = rows[0];
  return {
    toleranciaMin: parseInt(row[0]) || 5,
    horaSaGlobal: row[1] || '21:00',
    zonaHoraria: row[2] || 'America/Lima',
    modoMantenimiento: row[3] === 'true',
  };
}

export async function updateConfig(config: Partial<SystemConfig>): Promise<void> {
  const current = await getConfig();
  const merged = { ...current, ...config };
  await updateSheet(SHEET_RANGES.CONFIG_DATA, [
    [
      merged.toleranciaMin.toString(),
      merged.horaSaGlobal,
      merged.zonaHoraria,
      merged.modoMantenimiento.toString(),
    ],
  ]);
}

// ==========================================
// REPORT OPERATIONS
// ==========================================

export interface AttendanceReport {
  totalRecords: number;
  onTime: number;
  late: number;
  punctualityRate: number;
  byEmployee: Record<string, { name: string; onTime: number; late: number; total: number }>;
  byDate: Record<string, { onTime: number; late: number; total: number }>;
}

export async function getReport(
  startDate?: string,
  endDate?: string,
  rubro?: string
): Promise<AttendanceReport> {
  const attendance = await getAllAttendance();
  const employees = await getAllEmployees();
  
  const empMap = new Map(employees.map((e) => [e.id, e]));
  
  let filtered = attendance;
  
  // Filter by date range if provided
  if (startDate && endDate) {
    filtered = filtered.filter((r) => {
      return r.fecha >= startDate && r.fecha <= endDate;
    });
  }
  
  // Filter by rubro
  if (rubro && rubro !== 'Todos') {
    const rubroEmployees = new Set(
      employees.filter((e) => e.rubro === rubro).map((e) => e.id)
    );
    filtered = filtered.filter((r) => rubroEmployees.has(r.idEmp));
  }
  
  const onTime = filtered.filter((r) => r.estadoEn === 'A_tiempo').length;
  const late = filtered.filter((r) => r.estadoEn === 'Tardanza').length;
  
  const byEmployee: AttendanceReport['byEmployee'] = {};
  const byDate: AttendanceReport['byDate'] = {};
  
  for (const record of filtered) {
    const emp = empMap.get(record.idEmp);
    const empName = emp ? `${emp.nombre} ${emp.apellido}` : record.idEmp;
    
    if (!byEmployee[record.idEmp]) {
      byEmployee[record.idEmp] = { name: empName, onTime: 0, late: 0, total: 0 };
    }
    byEmployee[record.idEmp].total++;
    if (record.estadoEn === 'A_tiempo') byEmployee[record.idEmp].onTime++;
    else byEmployee[record.idEmp].late++;
    
    if (!byDate[record.fecha]) {
      byDate[record.fecha] = { onTime: 0, late: 0, total: 0 };
    }
    byDate[record.fecha].total++;
    if (record.estadoEn === 'A_tiempo') byDate[record.fecha].onTime++;
    else byDate[record.fecha].late++;
  }
  
  return {
    totalRecords: filtered.length,
    onTime,
    late,
    punctualityRate: filtered.length > 0 ? Math.round((onTime / filtered.length) * 100) : 0,
    byEmployee,
    byDate,
  };
}
