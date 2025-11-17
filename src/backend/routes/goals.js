const express = require('express');
const router = express.Router();
const asyncHandler = require('../middlewares/asyncHandler');
const { protect } = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');
const { createGoalSchema, updateGoalSchema } = require('../validations/goalSchemas');
const { createLimiter } = require('../middlewares/rateLimiter');
const {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal,
  getGoalTasks,
  searchGoals
} = require('../controllers/goalController');

// Aplicar middleware de autenticação a todas as rotas abaixo
router.use(protect);

// GET /goals - Listar todas as metas (com filtro opcional por userId)
router.get('/', asyncHandler(getGoals));
// GET /goals/search - Buscar metas por título ou descrição
router.get('/search', asyncHandler(searchGoals)); // Buscar Objetivos por Título e Status
// GET /goals/:id/tasks - Listar tarefas de uma meta específica (ANTES de /:id)
router.get('/:id/tasks', asyncHandler(getGoalTasks));

// GET /goals/:id - Buscar meta específica por ID
router.get('/:id', asyncHandler(getGoalById));

// POST /goals - Criar nova meta
router.post('/', createLimiter, validate(createGoalSchema), asyncHandler(createGoal));

// PATCH /goals/:id - Atualizar meta existente
router.patch('/:id', validate(updateGoalSchema), asyncHandler(updateGoal));

// DELETE /goals/:id - Excluir meta
router.delete('/:id', asyncHandler(deleteGoal));

module.exports = router;
