// src/lib/validations.ts

export interface PasswordValidation {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
}

/**
 * Valida se o nome contém apenas letras e espaços
 */
export function validateName(name: string): { isValid: boolean; error?: string } {
  const trimmedName = name.trim();
  
  if (trimmedName.length === 0) {
    return { isValid: false, error: 'Nome é obrigatório' };
  }
  
  if (trimmedName.length < 2) {
    return { isValid: false, error: 'Nome deve ter no mínimo 2 caracteres' };
  }
  
  // Aceita letras (incluindo acentuadas), espaços e hífens
  const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
  
  if (!nameRegex.test(trimmedName)) {
    return { isValid: false, error: 'Nome deve conter apenas letras' };
  }
  
  return { isValid: true };
}

/**
 * Valida formato de email
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const trimmedEmail = email.trim().toLowerCase();
  
  if (trimmedEmail.length === 0) {
    return { isValid: false, error: 'Email é obrigatório' };
  }
  
  // Regex mais rigoroso para email
  const emailRegex = /^[a-zA-Z0-9]([a-zA-Z0-9._-]*[a-zA-Z0-9])?@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+$/;
  
  if (!emailRegex.test(trimmedEmail)) {
    return { isValid: false, error: 'Email inválido' };
  }
  
  // Validações adicionais
  const parts = trimmedEmail.split('@');
  const localPart = parts[0];
  const domainPart = parts[1];
  
  // Verifica se o domínio tem pelo menos um ponto
  if (!domainPart || !domainPart.includes('.')) {
    return { isValid: false, error: 'Domínio de email inválido' };
  }
  
  // Verifica comprimento da parte local
  if (localPart.length < 1 || localPart.length > 64) {
    return { isValid: false, error: 'Email inválido' };
  }
  
  return { isValid: true };
}

/**
 * Valida senha com critérios de segurança
 */
export function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  
  // Critérios mínimos
  if (password.length < 8) {
    errors.push('Mínimo de 8 caracteres');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Uma letra maiúscula');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Uma letra minúscula');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Um número');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Um caractere especial (!@#$%^&*...)');
  }
  
  // Calcular força da senha
  if (errors.length === 0) {
    if (password.length >= 12) {
      strength = 'strong';
    } else if (password.length >= 10) {
      strength = 'medium';
    } else {
      strength = 'medium';
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    strength,
  };
}

/**
 * Formata nome próprio (primeira letra maiúscula)
 */
export function formatName(name: string): string {
  return name
    .trim()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Sanitiza input removendo caracteres não permitidos
 */
export function sanitizeNameInput(input: string): string {
  // Remove números e caracteres especiais, mantém apenas letras, espaços e hífens
  return input.replace(/[^a-zA-ZÀ-ÿ\s'-]/g, '');
}

/**
 * Valida confirmação de senha
 */
export function validatePasswordMatch(
  password: string,
  confirmPassword: string
): { isValid: boolean; error?: string } {
  if (password !== confirmPassword) {
    return { isValid: false, error: 'As senhas não coincidem' };
  }
  return { isValid: true };
}