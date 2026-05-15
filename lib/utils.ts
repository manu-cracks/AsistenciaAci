import { format, parse, differenceInMinutes, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

const TIMEZONE = process.env.NEXT_PUBLIC_TIMEZONE || 'America/Lima';

/**
 * Get current date/time in the configured timezone
 */
export function getNow(): Date {
  return toZonedTime(new Date(), TIMEZONE);
}

/**
 * Format a date to dd/MM/yyyy
 */
export function formatDate(date: Date): string {
  return format(date, 'dd/MM/yyyy');
}

/**
 * Format time to HH:mm
 */
export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

/**
 * Parse a time string (HH:mm) to a Date object on today's date
 */
export function parseTime(timeStr: string): Date {
  return parse(timeStr, 'HH:mm', getNow());
}

/**
 * Calculate if an employee is late based on their expected time, actual time, and tolerance
 */
export function calculateAttendanceStatus(
  expectedTime: string,
  actualTime: string,
  toleranceMinutes: number
): 'A_tiempo' | 'Tardanza' {
  const expected = parseTime(expectedTime);
  const actual = parseTime(actualTime);
  const diff = differenceInMinutes(actual, expected);
  return diff > toleranceMinutes ? 'Tardanza' : 'A_tiempo';
}

/**
 * Get date range for filter period
 */
export function getDateRange(period: 'day' | 'week' | 'month' | 'year', referenceDate?: Date): { start: Date; end: Date } {
  const now = referenceDate || getNow();
  switch (period) {
    case 'day':
      return { start: now, end: now };
    case 'week':
      return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
    case 'month':
      return { start: startOfMonth(now), end: endOfMonth(now) };
    case 'year':
      return { start: startOfYear(now), end: endOfYear(now) };
  }
}

/**
 * Check if a date string (dd/MM/yyyy) falls within a date range
 */
export function isDateInRange(dateStr: string, start: Date, end: Date): boolean {
  try {
    const date = parse(dateStr, 'dd/MM/yyyy', new Date());
    return isWithinInterval(date, { start, end });
  } catch {
    return false;
  }
}

/**
 * Parse dd/MM/yyyy to Date
 */
export function parseDate(dateStr: string): Date {
  return parse(dateStr, 'dd/MM/yyyy', new Date());
}

/**
 * Generate a simple hash for session signing
 */
export function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Create a signed session token
 */
export function createSessionToken(role: string, username: string): string {
  const secret = process.env.SESSION_SECRET || 'default_secret';
  const payload = `${role}:${username}:${Date.now()}`;
  const signature = simpleHash(payload + secret);
  return Buffer.from(`${payload}:${signature}`).toString('base64');
}

/**
 * Verify and decode a session token
 */
export function verifySessionToken(token: string): { role: string; username: string } | null {
  try {
    const secret = process.env.SESSION_SECRET || 'default_secret';
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length < 4) return null;
    
    const role = parts[0];
    const username = parts[1];
    const timestamp = parseInt(parts[2]);
    const signature = parts[3];
    
    // Check if token is expired (8 hours)
    const eightHoursMs = 8 * 60 * 60 * 1000;
    if (Date.now() - timestamp > eightHoursMs) return null;
    
    // Verify signature
    const expectedSignature = simpleHash(`${role}:${username}:${timestamp}` + secret);
    if (signature !== expectedSignature) return null;
    
    return { role, username };
  } catch {
    return null;
  }
}
