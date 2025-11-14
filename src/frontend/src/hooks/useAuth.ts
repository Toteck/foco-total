'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
}

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const isDev = process.env.NEXT_PUBLIC_DEV_MODE === 'true';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      setUser(JSON.parse(userStr));
    } else if (isDev) {
      // Modo dev: criar usuário fake
      const fakeUser = {
        id: 1,
        name: 'Dev User',
        email: 'dev@test.com'
      };
      setUser(fakeUser);
      localStorage.setItem('token', 'fake-dev-token');
      localStorage.setItem('user', JSON.stringify(fakeUser));
    } else {
      router.push('/login');
    }
    
    setLoading(false);
  }, [router, isDev]);

  const logout = () => {
    // Limpa dados
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    
    // Redireciona
    router.push('/login');
  };

  return { user, loading, logout };
}