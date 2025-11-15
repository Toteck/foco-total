import Cookies from 'js-cookie';

// URL da API - pega do .env ou usa localhost:5000 como padrão
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Interfaces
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
  const response = await fetch(`${API_URL}/api/auth/login`, { // ✅ Adicionado /api
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erro ao fazer login' }));
    throw new Error(error.message || 'Erro ao fazer login');
  }

  return response.json();
}

// Função de Registro
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/auth/register`, { // ✅ Adicionado /api
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erro ao criar conta' }));
    throw new Error(error.message || 'Erro ao criar conta');
  }

  return response.json();
}

// Função para pegar o token
export function getToken(): string | undefined {
  const cookieToken = Cookies.get('token');
  if (cookieToken) return cookieToken;
  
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
    logout();
    throw new Error('Sessão expirada');
  }

  return response;
}

// Função de Logout
export function logout() {
  Cookies.remove('token');
  
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  
  window.location.href = '/login';
}