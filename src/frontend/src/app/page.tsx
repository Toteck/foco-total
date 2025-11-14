
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Verifica se está logado
    const token = localStorage.getItem('token');
    
    if (token) {
      // Se está logado, vai para tarefas
      router.push('/tarefas');
    } else {
      // Se não está logado, vai para login
      router.push('/login');
    }
  }, [router]);

  // Mostra loading enquanto redireciona
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-teal-900 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="mt-4 text-teal-900 font-medium">Carregando...</p>
      </div>
    </div>
  );
}