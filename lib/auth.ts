import { ROLES, SESSION_COOKIE, type Role } from './constants';
import { createSessionToken, verifySessionToken } from './utils';
import { cookies } from 'next/headers';

/**
 * Validate credentials against .env variables
 */
export function validateCredentials(
  username: string,
  password: string
): { valid: boolean; role: Role | null } {
  const ownerUser = process.env.OWNER_USER?.trim();
  const ownerPass = process.env.OWNER_PASS?.trim();
  const recUser = process.env.RECEPTIONIST_USER?.trim();
  const recPass = process.env.RECEPTIONIST_PASS?.trim();

  if (username === ownerUser && password === ownerPass) {
    return { valid: true, role: ROLES.OWNER };
  }
  if (username === recUser && password === recPass) {
    return { valid: true, role: ROLES.RECEPTIONIST };
  }
  return { valid: false, role: null };
}

/**
 * Create a session cookie
 */
export function createSession(role: Role, username: string): string {
  return createSessionToken(role, username);
}

/**
 * Get session from cookies (server-side)
 */
export async function getSession(): Promise<{ role: Role; username: string } | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE);
  if (!sessionCookie) return null;
  
  const result = verifySessionToken(sessionCookie.value);
  if (!result) return null;
  
  return { role: result.role as Role, username: result.username };
}

/**
 * Check if the current user has the required role
 */
export async function requireRole(requiredRole: Role): Promise<{ role: Role; username: string } | null> {
  const session = await getSession();
  if (!session) return null;
  
  // OWNER has access to everything
  if (session.role === ROLES.OWNER) return session;
  
  // Check specific role
  if (session.role === requiredRole) return session;
  
  return null;
}
