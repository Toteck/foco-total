const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const { register, login, logout } = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { registerSchema, loginSchema } = require('../validations/authSchemas');
const { authLimiter } = require('../middlewares/rateLimiter');

// Rota de registro
router.post('/register', authLimiter, validate(registerSchema), asyncHandler(register));

// Rota de login
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(login));

// Rota de logout
router.post('/logout', asyncHandler(logout));

module.exports = router;
