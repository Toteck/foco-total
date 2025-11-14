const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const { register, login } = require('../controllers/authController');

// Rota de registro
router.post('/register', asyncHandler(register));

// Rota de login
router.post('/login', asyncHandler(login));

module.exports = router;
