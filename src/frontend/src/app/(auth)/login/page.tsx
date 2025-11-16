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
import { login } from '@/services/authService';
import Image from 'next/image';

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
      // Usando o authService em vez de fetch direto
      const response = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      // ✅ Salvar token em COOKIE (não localStorage)
      Cookies.set('token', response.token, {
        expires: 7, // 7 dias
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      });

      // Também salvar user no localStorage se precisar
      localStorage.setItem('user', JSON.stringify(response.user));

      // Redirecionar para a página principal
      router.push('/tasks');
      router.refresh(); // Força refresh para o middleware detectar o cookie

    } catch (err: any) {
      setErrors({ general: err.message || 'Erro ao conectar com o servidor' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4" style={{ background: 'linear-gradient(to right, #C4375F, #8B4968, #5A5A70, #3D6B6E, #2A7A6C)' }}>
      <Card className="bg-[var(--color-bg-card)] w-full max-w-sm shadow-lg z-10 border-none">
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
                className={`h-10 rounded-lg text-sm ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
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
                  className={`h-10 rounded-lg pr-10 text-sm ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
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

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20">
        <div className="flex items-center gap-2">
          <Image src={"./logo-grupoboticario.svg"} alt='logo grupo boticário' width={100} height={100}></Image>
        </div>
      </div>

    </div>
  );
}