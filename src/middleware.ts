import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const teacherToken = request.cookies.get('jwt')?.value;
  const studentToken = request.cookies.get('student_jwt')?.value;
  const { pathname } = request.nextUrl;

  if (pathname === '/student') {
    return studentToken
      ? NextResponse.redirect(new URL('/student/dashboard', request.url))
      : NextResponse.redirect(new URL('/student/login', request.url));
  }

  // ── Teacher routes ──
  const isTeacherAuthPage = pathname === '/login';
  const isTeacherProtected = pathname.startsWith('/dashboard');

  if (isTeacherAuthPage && teacherToken) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  if (isTeacherProtected && !teacherToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // ── Student routes ──
  const isStudentAuthPage = pathname === '/student/login' || pathname === '/student/register';
  const isStudentProtected = pathname.startsWith('/student/') && !isStudentAuthPage;

  if (isStudentAuthPage && studentToken) {
    return NextResponse.redirect(new URL('/student/dashboard', request.url));
  }
  if (isStudentProtected && !studentToken) {
    return NextResponse.redirect(new URL('/student/login', request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ['/dashboard/:path*', '/login', '/student', '/student/:path*'],
};

