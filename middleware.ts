import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE, ROLES } from './lib/constants';
import { verifySessionToken } from './lib/utils';

// Routes that require OWNER role
const ownerOnlyRoutes = ['/dashboard', '/employees', '/config'];
const ownerOnlyApiRoutes = ['/api/employees', '/api/config'];

// Routes that require any authenticated user
const protectedRoutes = ['/checkin', '/dashboard', '/employees', '/config'];
const protectedApiRoutes = ['/api/attendance', '/api/employees', '/api/config'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip auth routes
  if (pathname.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Check if route needs protection
  const isProtectedPage = protectedRoutes.some((r) => pathname.startsWith(r));
  const isProtectedApi = protectedApiRoutes.some((r) => pathname.startsWith(r));

  if (!isProtectedPage && !isProtectedApi) {
    return NextResponse.next();
  }

  // Get session from cookie
  const sessionCookie = request.cookies.get(SESSION_COOKIE);
  if (!sessionCookie) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Verify session
  const session = verifySessionToken(sessionCookie.value);
  if (!session) {
    if (isProtectedApi) {
      return NextResponse.json({ error: 'Sesión expirada' }, { status: 401 });
    }
    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  // Check role for owner-only routes
  const isOwnerOnlyPage = ownerOnlyRoutes.some((r) => pathname.startsWith(r));
  const isOwnerOnlyApi = ownerOnlyApiRoutes.some((r) => pathname.startsWith(r));

  if ((isOwnerOnlyPage || isOwnerOnlyApi) && session.role !== ROLES.OWNER) {
    if (isOwnerOnlyApi) {
      return NextResponse.json({ error: 'Acceso denegado. Solo para dueños.' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/checkin', request.url));
  }

  // Add role to headers for downstream use
  const response = NextResponse.next();
  response.headers.set('x-user-role', session.role);
  response.headers.set('x-user-name', session.username);
  return response;
}

export const config = {
  matcher: [
    '/checkin/:path*',
    '/dashboard/:path*',
    '/employees/:path*',
    '/config/:path*',
    '/api/attendance/:path*',
    '/api/employees/:path*',
    '/api/config/:path*',
  ],
};
