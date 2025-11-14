const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const { protect } = require('../middlewares/authMiddleware');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

// Aplicar middleware de autenticação a todas as rotas abaixo
router.use(protect);

// GET /tasks - Listar todas as tarefas (com filtros opcionais)
router.get('/', asyncHandler(getTasks));

// GET /tasks/:id - Buscar tarefa específica por ID
router.get('/:id', asyncHandler(getTaskById));

// POST /tasks - Criar nova tarefa
router.post('/', asyncHandler(createTask));

// PATCH /tasks/:id - Atualizar tarefa existente
router.patch('/:id', asyncHandler(updateTask));

// DELETE /tasks/:id - Excluir tarefa
router.delete('/:id', asyncHandler(deleteTask));

module.exports = router;
