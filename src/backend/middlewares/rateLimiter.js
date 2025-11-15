const rateLimit = require('express-rate-limit');

// Disable rate limiting in test environment
const isTestEnvironment = process.env.NODE_ENV === 'test';

// Rate limiter geral para API
const apiLimiter = isTestEnvironment ? (req, res, next) => next() : rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // Limite de 100 requisições por windowMs
  message: {
    error: 'Muitas requisições deste IP, tente novamente em 15 minutos'
  },
  standardHeaders: true, // Retorna info de rate limit nos headers `RateLimit-*`
  legacyHeaders: false, // Desabilita headers `X-RateLimit-*`
});

// Rate limiter específico para autenticação (mais restritivo)
const authLimiter = isTestEnvironment ? (req, res, next) => next() : rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // Limite de 5 tentativas de login por windowMs
  message: {
    error: 'Muitas tentativas de login, tente novamente em 15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Não conta requisições bem-sucedidas
});

// Rate limiter para criação de recursos
const createLimiter = isTestEnvironment ? (req, res, next) => next() : rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // Limite de 10 criações por minuto
  message: {
    error: 'Muitas criações em pouco tempo, aguarde um momento'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = {
  apiLimiter,
  authLimiter,
  createLimiter
};
