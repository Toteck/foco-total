'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validateEmail } from '@/lib/validations';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    
    if (errors.email) {
      setErrors(prev => ({ ...prev, email: undefined }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    
    if (errors.password) {
      setErrors(prev => ({ ...prev, password: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
    
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error;
    }
    
    if (password.length === 0) {
      newErrors.password = 'Senha é obrigatória';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Email ou senha incorretos');
      }

      // ✅ Salvar token em COOKIE (não localStorage)
      if (data.token) {
        Cookies.set('token', data.token, { 
          expires: 7, // 7 dias
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production'
        });
        
        // Também salvar user no localStorage se precisar
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      // Redirecionar para a página principal
      router.push('/tarefas');
      router.refresh(); // Força refresh para o middleware detectar o cookie
      
    } catch (err: any) {
      setErrors({ general: err.message || 'Erro ao conectar com o servidor' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-sm shadow-sm border-none">
        <CardHeader className="space-y-1 pb-2 pt-4">
          <div className="flex justify-center mb-1">
            <div className="w-12 h-12 bg-teal-900 rounded-2xl flex items-center justify-center">
              <div className="w-7 h-7 border-3 border-white rounded-lg"></div>
            </div>
          </div>
          <CardTitle className="text-base font-semibold text-teal-900 text-center">
            Foco Total
          </CardTitle>
          <CardDescription className="text-center text-xs">
            Organize suas tarefas com eficiência
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-4 pt-2">
          {errors.general && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs font-medium text-gray-900">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={handleEmailChange}
                className={`h-10 rounded-lg text-sm ${
                  errors.email ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email}</p>
              )}
            </div>
            
            <div className="space-y-1">
              <Label htmlFor="password" className="text-xs font-medium text-gray-900">
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={handlePasswordChange}
                  className={`h-10 rounded-lg pr-10 text-sm ${
                    errors.password ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <Button 
              type="submit"
              className="w-full h-10 bg-teal-900 hover:bg-teal-800 text-white rounded-lg font-medium text-sm"
              disabled={isLoading}
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>

            <div className="text-center">
              <a href="/register" className="text-xs text-teal-900 hover:underline font-medium">
                Criar conta
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}