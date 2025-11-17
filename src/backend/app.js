require('dotenv').config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var helmet = require('helmet');

// Importar rotas
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var tasksRouter = require('./routes/tasks');
var goalsRouter = require('./routes/goals');
var authRouter = require('./routes/auth');

// Importar rate limiters
const { apiLimiter } = require('./middlewares/rateLimiter');

// Importar configuração do Swagger
let setupSwagger;
try {
  setupSwagger = require('./config/swagger');
} catch (err) {
  console.log('⚠️ Swagger não carregado:', err.message);
}

var app = express();
console.log('✅ App carregado com sucesso');

// Configurar Swagger
if (setupSwagger) {
  try {
    setupSwagger(app);
  } catch (err) {
    console.log('⚠️ Erro ao configurar Swagger:', err.message);
  }
}

// Configuração de segurança
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  crossOriginEmbedderPolicy: false,
}));


// Configuração de CORS melhorada
const allowedOrigins = [
  'http://localhost:3000',
  'https://foco-total-d1noqa2l0-totecks-projects.vercel.app',
  process.env.FRONTEND_URL
].filter(Boolean); // Remove valores undefined

const corsOptions = {
  origin: function (origin, callback) {
    // Permite requisições sem origin (como Postman, curl)
    if (!origin) return callback(null, true);

    // Remove barra final se existir
    const normalizedOrigin = origin.endsWith('/') ? origin.slice(0, -1) : origin;

    // Verifica se a origem está permitida
    const isAllowed = allowedOrigins.some(allowed => {
      const normalizedAllowed = allowed.endsWith('/') ? allowed.slice(0, -1) : allowed;
      return normalizedAllowed === normalizedOrigin;
    });

    if (isAllowed) {
      callback(null, true);
    } else {
      console.log('❌ Origem bloqueada:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

console.log('🌐 Origens permitidas:', allowedOrigins);

// Middlewares
app.use(cors(corsOptions));
app.use(logger('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: false, limit: '10mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Aplicar rate limiting geral
app.use('/api/', apiLimiter);

// Rota de Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: '🎯 Servidor Foco Total está rodando!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Rotas da API
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/auth', authRouter);


// Catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// Error handler
app.use(function (err, req, res, next) {
  // Set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  const statusCode = err.statusCode || err.status || 500;

  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    ...(req.app.get('env') === 'development' && { stack: err.stack })
  });
});

module.exports = app;