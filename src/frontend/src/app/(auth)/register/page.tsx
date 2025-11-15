'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, EyeOff, AlertCircle, CheckCircle, X, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  validateName, 
  validateEmail, 
  validatePassword, 
  validatePasswordMatch,
  sanitizeNameInput,
  formatName 
} from '@/lib/validations';
import { register } from '@/services/authService';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const [success, setSuccess] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const passwordValidation = validatePassword(formData.password);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    let processedValue = value;
    
    // Sanitiza input de nome (remove números e caracteres especiais)
    if (name === 'name') {
      processedValue = sanitizeNameInput(value);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));
    
    // Limpa erro ao digitar
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};
    
    // Validar nome
    const nameValidation = validateName(formData.name);
    if (!nameValidation.isValid) {
      newErrors.name = nameValidation.error;
    }
    
    // Validar email
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error;
    }
    
    // Validar senha
    if (!passwordValidation.isValid) {
      newErrors.password = 'A senha não atende aos requisitos de segurança';
    }
    
    // Validar confirmação de senha
    const passwordMatchValidation = validatePasswordMatch(
      formData.password,
      formData.confirmPassword
    );
    if (!passwordMatchValidation.isValid) {
      newErrors.confirmPassword = passwordMatchValidation.error;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    // Validar formulário
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Usar a função register do service
      const data = await register({
        name: formatName(formData.name),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      // Salvar token em COOKIE
      Cookies.set('token', data.token, { 
        expires: 7,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      });
      
      // Salvar token no localStorage também
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      // Mostrar mensagem de sucesso
      setSuccess(true);

      // Redirecionar após 2 segundos para tasks
      setTimeout(() => {
        router.push('/tasks');
        router.refresh();
      }, 2000);
      
    } catch (err: any) {
      setErrors({ general: err.message || 'Erro ao conectar com o servidor' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStrengthColor = () => {
    switch (passwordValidation.strength) {
      case 'strong': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-red-500';
    }
  };

  const getStrengthText = () => {
    switch (passwordValidation.strength) {
      case 'strong': return 'Forte';
      case 'medium': return 'Média';
      default: return 'Fraca';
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
            Criar Conta
          </CardTitle>
          <CardDescription className="text-center text-xs">
            Comece a organizar suas tarefas hoje
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-4 pt-2">
          {errors.general && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{errors.general}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 bg-green-50 text-green-800 border-green-200">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>Conta criada com sucesso! Redirecionando...</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="name" className="text-xs font-medium text-gray-900">
                Nome Completo
              </Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Seu nome"
                value={formData.name}
                onChange={handleChange}
                className={`h-10 rounded-lg text-sm ${
                  errors.name ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.name && (
                <p className="text-xs text-red-600 mt-1">{errors.name}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="email" className="text-xs font-medium text-gray-900">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={handleChange}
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
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setPasswordFocused(true)}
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
              
              {/* Indicador de força da senha */}
              {formData.password && (
                <div className="space-y-1 mt-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all ${getStrengthColor()}`}
                        style={{ 
                          width: passwordValidation.isValid ? '100%' : 
                                 passwordValidation.errors.length <= 2 ? '66%' : '33%' 
                        }}
                      />
                    </div>
                    <span className="text-xs font-medium">{getStrengthText()}</span>
                  </div>
                </div>
              )}
              
              {/* Requisitos da senha */}
              {(passwordFocused || formData.password) && (
                <div className="mt-2 p-2 bg-gray-50 rounded-lg space-y-1">
                  <p className="text-xs font-medium text-gray-700 mb-1">Requisitos da senha:</p>
                  {[
                    { text: 'Mínimo de 8 caracteres', valid: formData.password.length >= 8 },
                    { text: 'Uma letra maiúscula', valid: /[A-Z]/.test(formData.password) },
                    { text: 'Uma letra minúscula', valid: /[a-z]/.test(formData.password) },
                    { text: 'Um número', valid: /[0-9]/.test(formData.password) },
                    { text: 'Um caractere especial', valid: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password) },
                  ].map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      {req.valid ? (
                        <Check className="h-3 w-3 text-green-600" />
                      ) : (
                        <X className="h-3 w-3 text-gray-400" />
                      )}
                      <span className={`text-xs ${req.valid ? 'text-green-600' : 'text-gray-600'}`}>
                        {req.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              
              {errors.password && (
                <p className="text-xs text-red-600 mt-1">{errors.password}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirmPassword" className="text-xs font-medium text-gray-900">
                Confirmar Senha
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`h-10 rounded-lg pr-10 text-sm ${
                    errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            <Button 
              type="submit"
              className="w-full h-10 bg-teal-900 hover:bg-teal-800 text-white rounded-lg font-medium text-sm"
              disabled={isLoading || success}
            >
              {isLoading ? 'Criando conta...' : 'Criar conta'}
            </Button>

            <div className="text-center">
              <a href="/login" className="text-xs text-teal-900 hover:underline font-medium">
                Já tem uma conta? Entrar
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}