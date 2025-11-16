import Cookies from 'js-cookie';
import { API_URL } from '@/lib/api';
export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
}

// Função de Login
export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Erro ao fazer login');
  }

  const result = await response.json();

  // Salvar automaticamente
  Cookies.set('token', result.token, {
    expires: 7,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  localStorage.setItem('token', result.token);
  localStorage.setItem('user', JSON.stringify(result.user));

  return result;
}

// Função de Registro
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Erro ao criar conta');
  }

  const result = await response.json();

  Cookies.set('token', result.token, {
    expires: 7,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production'
  });

  localStorage.setItem('token', result.token);
  localStorage.setItem('user', JSON.stringify(result.user));

  return result;
}

// Função de Logout
export function logout() {
  // Remove token e dados do usuário
  Cookies.remove('token');
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  // Redireciona para login
  window.location.href = '/login';
}