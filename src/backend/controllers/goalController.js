const { PrismaClient } = require('@prisma/client');
const asyncHandler = require('../middlewares/asyncHandler');

// Criar instância do Prisma com tratamento de erro
const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

// Testar conexão ao inicializar
prisma.$connect()
  .then(() => console.log('✅ Prisma conectado (Goals)'))
  .catch((err) => {
    console.error('❌ Erro ao conectar Prisma (Goals):', err.message);
    console.error('💡 Verifique se o PostgreSQL está rodando e as credenciais no .env');
  });

// GET /goals - Listar todas as metas
const getGoals = asyncHandler(async (req, res) => {
  const userId = req.user.id;


  const goals = await prisma.goal.findMany({
    where: { userId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      tasks: {
        select: { id: true, title: true, status: true, goalId: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Garantir que sempre haja a propriedade tasks (mesmo vazia)
  const normalized = goals.map(g => ({ ...g, tasks: g.tasks || [] }));
  res.json(normalized);
});

// GET /goals/search - Buscar e filtrar goals
const searchGoals = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { q, status } = req.query; // q = query de busca, status = completed/pending

  // Validar status se fornecido
  if (status && !['completed', 'pending', 'all'].includes(status.toLowerCase())) {
    return res.status(400).json({
      error: 'O campo "status" deve ser "completed", "pending" ou "all"'
    });
  }

  // Construir filtro base
  const where = { userId };

  // Adicionar busca por título (case-insensitive)
  if (q && q.trim() !== '') {
    where.title = {
      contains: q.trim(),
      mode: 'insensitive' // case-insensitive
    };
  }

  // Adicionar filtro de status
  if (status && status.toLowerCase() !== 'all') {
    where.completed = status.toLowerCase() === 'completed';
  }

  const goals = await prisma.goal.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      tasks: {
        select: {
          id: true,
          title: true,
          status: true,
          goalId: true,
          createdAt: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Garantir que sempre haja a propriedade tasks (mesmo vazia)
  const normalized = goals.map(g => ({ ...g, tasks: g.tasks || [] }));

  res.json(normalized);
});

// GET /goals/:id - Buscar meta por ID
const getGoalById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const goal = await prisma.goal.findFirst({
    where: { id, userId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      tasks: {
        select: { id: true, title: true, status: true, createdAt: true, goalId: true }
      }
    }
  });

  if (!goal) {
    return res.status(404).json({ error: 'Meta não encontrada' });
  }

  res.json(goal);
});

// POST /goals - Criar nova meta
const createGoal = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { title, description, target, deadline } = req.body;


  // Validações
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'O campo "title" é obrigatório e não pode estar vazio' });
  }

  if (target !== undefined && target !== null) {
    const targetNum = parseInt(target);
    if (isNaN(targetNum) || targetNum < 0) {
      return res.status(400).json({ error: 'O campo "target" deve ser um número positivo' });
    }
  }

  if (deadline && isNaN(Date.parse(deadline))) {
    return res.status(400).json({ error: 'O campo "deadline" deve ser uma data válida no formato ISO 8601' });
  }

  // Verificar se o usuário existe
  const userExists = await prisma.user.findUnique({ where: { id: userId } });
  if (!userExists) {
    return res.status(404).json({ error: 'Usuário não encontrado' });
  }

  const goal = await prisma.goal.create({
    data: {
      title: title.trim(),
      description: description ? description.trim() : null,
      target: target ? parseInt(target) : 0,
      deadline: deadline ? new Date(deadline) : null,
      userId,
      completed: false
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  res.status(201).json(goal);
});

async function updateGoalCompletionStatus(goalId) {
  // Buscar todas as tasks do goal
  const tasks = await prisma.task.findMany({
    where: { goalId },
    select: { status: true }
  });

  // Se não tem tasks, o goal não pode estar completo
  if (tasks.length === 0) {
    await prisma.goal.update({
      where: { id: goalId },
      data: { completed: false }
    });
    return;
  }

  // Verificar se TODAS as tasks estão COMPLETED
  const allCompleted = tasks.every(task => task.status === 'COMPLETED');

  // Atualizar o goal
  await prisma.goal.update({
    where: { id: goalId },
    data: { completed: allCompleted }
  });
}


// PATCH /goals/:id - Atualizar meta
const updateGoal = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, description, target, current, deadline } = req.body;

  // Validações
  if (title !== undefined && (title === '' || (typeof title === 'string' && title.trim() === ''))) {
    return res.status(400).json({ error: 'O campo "title" não pode estar vazio' });
  }

  if (target !== undefined && target !== null) {
    const targetNum = parseInt(target);
    if (isNaN(targetNum) || targetNum < 0) {
      return res.status(400).json({ error: 'O campo "target" deve ser um número positivo' });
    }
  }

  if (current !== undefined && current !== null) {
    const currentNum = parseInt(current);
    if (isNaN(currentNum) || currentNum < 0) {
      return res.status(400).json({ error: 'O campo "current" deve ser um número positivo' });
    }
  }

  if (deadline !== undefined && deadline !== null && deadline !== '' && isNaN(Date.parse(deadline))) {
    return res.status(400).json({ error: 'O campo "deadline" deve ser uma data válida no formato ISO 8601' });
  }

  // Verificar se a meta existe
  const goalExists = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goalExists) {
    return res.status(404).json({ error: 'Meta não encontrada' });
  }

  const goal = await prisma.goal.update({
    where: { id },
    data: {
      ...(title && { title: title.trim() }),
      ...(description !== undefined && { description: description ? description.trim() : null }),
      ...(target !== undefined && { target: parseInt(target) }),
      ...(current !== undefined && { current: parseInt(current) }),
      ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null })
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  res.json(goal);
});

// DELETE /goals/:id - Excluir meta
const deleteGoal = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  // Verificar se a meta existe
  const goalExists = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goalExists) {
    return res.status(404).json({ error: 'Meta não encontrada' });
  }

  await prisma.goal.delete({
    where: { id }
  });

  res.status(204).send();
});

// GET /goals/:id/tasks - Listar tarefas de uma meta específica
const getGoalTasks = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  // Verificar se a meta existe
  const goalExists = await prisma.goal.findFirst({ where: { id, userId } });
  if (!goalExists) {
    return res.status(404).json({ error: 'Meta não encontrada' });
  }

  const tasks = await prisma.task.findMany({
    where: { goalId: id },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json(tasks);
});

module.exports = {
  getGoals,
  getGoalById,
  createGoal,
  updateGoal,
  deleteGoal,
  getGoalTasks,
  searchGoals
};
