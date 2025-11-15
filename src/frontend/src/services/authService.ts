import { API_URL } from '@/lib/api';
import Cookies from 'js-cookie';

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
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Erro ao fazer login');
  }

  return response.json();
}

// Função de Registro
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Erro ao criar conta');
  }

  return response.json();
}

// Função para pegar o token (de cookie ou localStorage)
export function getToken(): string | undefined {
  // Tenta pegar do cookie primeiro (para SSR)
  const cookieToken = Cookies.get('token');
  if (cookieToken) return cookieToken;
  
  // Fallback para localStorage (client-side)
  if (typeof window !== 'undefined') {
    return localStorage.getItem('token') || undefined;
  }
  
  return undefined;
}

// Função para fazer requisições autenticadas
export async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token expirado - fazer logout
    logout();
    throw new Error('Sessão expirada');
  }

  return response;
}

// Função de Logout
export function logout() {
  // Remove token do cookie
  Cookies.remove('token');
  
  // Remove token e dados do usuário do localStorage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  
  // Redireciona para login
  window.location.href = '/login';
}