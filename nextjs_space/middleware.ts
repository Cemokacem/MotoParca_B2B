import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Admin routes protection
    if (pathname.startsWith('/admin')) {
      if (token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/bayi', req.url));
      }
    }

    // Dealer routes protection
    if (pathname.startsWith('/bayi')) {
      if (token?.role !== 'DEALER' && token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/giris', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;
        
        // Public routes
        if (
          pathname === '/' ||
          pathname === '/giris' ||
          pathname === '/kayit' ||
          pathname.startsWith('/api/auth') ||
          pathname === '/api/signup'
        ) {
          return true;
        }

        // Protected routes need authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.svg|og-image.png|robots.txt).*)'],
};
