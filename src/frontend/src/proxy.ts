// middleware.js
import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {

  const token = request.cookies.get('token')?.value

  const { pathname } = request.nextUrl

  // Define rotas públicas
  const publicRoutes = ['/login', '/register', '/esqueci-senha', '/']

  // Verifica se a rota atual é pública
  const isPublicRoute = publicRoutes.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  // Se não é rota pública e não tem token, redireciona
  if (!isPublicRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Se tem token e está tentando acessar login/register, redireciona
  if (token && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/tasks', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg|.*\\.svg).*)',
  ],
}