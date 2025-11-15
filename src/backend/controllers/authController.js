const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../middlewares/asyncHandler');
const prisma = new PrismaClient();

// Registrar novo usuário
const register = asyncHandler (async (req, res) => {
  const { name, email, password } = req.body;

  // Validar campos
  if (!name || !email || !password) {
    const err = new Error('Todos os campos são obrigatórios');
    err.statusCode = 400;
    throw err;
  }

  // Verificar se e-mail já está cadastrado
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
        const err = new Error('Este e-mail já está em uso');
    err.statusCode = 409;
    throw err;
  }

  // Criptografar senha
  const hashedPassword = await bcrypt.hash(password, 10);

  // Criar novo usuário
  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });

  // Retornar dados sem senha
  res.status(201).json({ 
     message: 'Usuário registrado com sucesso!',
     user: {id: user.id, name: user.name, email: user.email},
      });
});

// Login de usuário
const login = asyncHandler (async (req, res) => {
    const { email, password } = req.body;

  // Validar campos
  if (!email || !password) {
   const err = new Error('Email e senha são obrigatórios');
    err.statusCode = 400;
    throw err;
 }

  // Verificar se usuário existe
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    const err = new Error('E-mail ou senha incorretos');
    err.statusCode = 401;
    throw err;
  }

  // Validar senha
  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
   const err = new Error('E-mail ou senha incorretos');
    err.statusCode = 401;
    throw err;
  }

  // Gerar token JWT
  const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h', });

  res.status(200).json({
      message: 'Login realizado com sucesso!',
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
});

// Logout de usuário
const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    message: 'Logout realizado com sucesso!',
  });
});

module.exports = { register, login, logout };
