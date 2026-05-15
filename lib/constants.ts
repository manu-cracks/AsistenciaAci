// Sheet tab names and ranges
export const SHEETS = {
  EMPLEADOS: 'Empleados',
  ASISTENCIA: 'Asistencia',
  CONFIG: 'Config',
} as const;

export const SHEET_RANGES = {
  EMPLEADOS_ALL: 'Empleados!A:H',
  EMPLEADOS_DATA: 'Empleados!A2:H',
  ASISTENCIA_ALL: 'Asistencia!A:F',
  ASISTENCIA_DATA: 'Asistencia!A2:F',
  CONFIG_ALL: 'Config!A1:D1',
  CONFIG_DATA: 'Config!A2:D2',
} as const;

// API routes
export const API_ROUTES = {
  LOGIN: '/api/auth/login',
  LOGOUT: '/api/auth/logout',
  ATTENDANCE: '/api/attendance',
  EMPLOYEES: '/api/employees',
  CONFIG: '/api/config',
} as const;

// Roles
export const ROLES = {
  OWNER: 'OWNER',
  RECEPTIONIST: 'RECEPTIONIST',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// Session cookie name
export const SESSION_COOKIE = 'spa_session';

// Attendance states
export const ATTENDANCE_STATES = {
  ON_TIME: 'A_tiempo',
  LATE: 'Tardanza',
} as const;

// Employee states
export const EMPLOYEE_STATES = {
  ACTIVE: 'Activo',
  INACTIVE: 'Inactivo',
} as const;

// Rubros available
export const RUBROS = [
  'Barbería',
  'Spa',
  'Recepción',
  'Limpieza',
  'Administración',
] as const;
