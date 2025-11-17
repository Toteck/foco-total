const { PrismaClient } = require('@prisma/client');
const asyncHandler = require('../middlewares/asyncHandler');

// Criar instância do Prisma com tratamento de erro
const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

// Testar conexão ao inicializar
prisma.$connect()
  .then(() => console.log('✅ Prisma conectado (Tasks)'))
  .catch((err) => {
    console.error('❌ Erro ao conectar Prisma (Tasks):', err.message);
    console.error('💡 Verifique se o PostgreSQL está rodando e as credenciais no .env');
  });

/**
 * Atualiza automaticamente o status 'completed' de um Goal
 * baseado no status de suas tasks
 */
async function updateGoalCompletionStatus(goalId) {
  // Se goalId não for fornecido, sair
  if (!goalId) return;

  // Buscar goal com suas tasks
  const goal = await prisma.goal.findUnique({
    where: { id: goalId },
    select: {
      target: true,
      tasks: { select: { status: true } }
    }
  });

  // Se goal não existir, sair
  if (!goal) return;

  // Calcular progresso
  const { tasks, target } = goal;

  // Se não houver tasks, marcar como não completado e progresso 0
  if (tasks.length === 0) {
    await prisma.goal.update({
      where: { id: goalId },
      data: { current: 0, completed: false }
    });
    return;
  }

  // Contar tasks completadas
  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;
  // Todas completas?
  const allCompleted = completedCount === tasks.length;
  // Atingiu target? (se target > 0)
  const metaTarget = target === 0 || completedCount >= target;
  // Goal completo = todas completas E atingiu target
  const isCompleted = allCompleted && metaTarget;

  await prisma.goal.update({
    where: { id: goalId },
    data: {
      current: completedCount,
      completed: isCompleted
    }
  });
}

// GET /tasks - Listar todas as tarefas
const getTasks = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { status, goalId } = req.query;

  // Validar status se fornecido
  if (status && !['PENDING', 'COMPLETED'].includes(status)) {
    return res.status(400).json({ error: 'O campo "status" deve ser "PENDING" ou "COMPLETED"' });
  }

  // Montar filtro de forma robusta
  const where = { userId };
  if (status) where.status = status;
  if (goalId) where.goalId = goalId;

  const tasks = await prisma.task.findMany({
    where,
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      goal: {
        select: { id: true, title: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json(tasks);
});

// GET /tasks/:id - Buscar tarefa por ID
const getTaskById = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      goal: {
        select: { id: true, title: true }
      },
    }
  });

  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });

  }

  res.json(task);
});

// POST /tasks - Criar nova tarefa
const createTask = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { title, description, status, dueDate, goalId } = req.body;

  // Validações
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'O campo "title" é obrigatório e não pode estar vazio' });

  }

  if (status && !['PENDING', 'COMPLETED'].includes(status)) {
    return res.status(400).json({ error: 'O campo "status" deve ser "PENDING" ou "COMPLETED"' });
  }

  if (dueDate && isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ error: 'O campo "dueDate" deve ser uma data válida no formato ISO 8601' });
  }

  // Verificar se o usuário existe
  const userExists = await prisma.user.findUnique({ where: { id: userId } });
  if (!userExists) {
    return res.status(404).json({ error: 'Usuário não encontrado' });
  }

  // Verificar se a meta existe (se goalId foi fornecido)
  if (goalId) {
    const goalExists = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goalExists) {
      return res.status(404).json({ error: 'Meta não encontrada' });
    }
  }

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: description ? description.trim() : null,
      status: status || 'PENDING',
      dueDate: dueDate ? new Date(dueDate) : null,
      userId,
      goalId: goalId || null
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      goal: {
        select: { id: true, title: true }
      }
    }
  });

  // Atualizar status da meta associada, se aplicável
  if (goalId) {
    await updateGoalCompletionStatus(goalId);
  }

  res.status(201).json(task);
});

// PATCH /tasks/:id - Atualizar tarefa
const updateTask = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { title, description, status, dueDate, goalId } = req.body;

  // Validações
  if (title !== undefined && (title === '' || (typeof title === 'string' && title.trim() === ''))) {
    return res.status(400).json({ error: 'O campo "title" não pode estar vazio' });
  }

  if (status && !['PENDING', 'COMPLETED'].includes(status)) {
    return res.status(400).json({ error: 'O campo "status" deve ser "PENDING" ou "COMPLETED"' });
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== '' && isNaN(Date.parse(dueDate))) {
    return res.status(400).json({ error: 'O campo "dueDate" deve ser uma data válida no formato ISO 8601' });
  }

  // Verificar se a tarefa existe
  const taskExists = await prisma.task.findFirst({ where: { id, userId } });
  if (!taskExists) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }

  // Verificar se a meta existe (se goalId foi fornecido e não é null)
  if (goalId !== undefined && goalId !== null) {
    const goalExists = await prisma.goal.findUnique({ where: { id: goalId } });
    if (!goalExists) {
      return res.status(404).json({ error: 'Meta não encontrada' });
    }
  }

  // Preparar dados para atualização
  const updateData = {};
  if (title) updateData.title = title.trim();
  if (description !== undefined) updateData.description = description ? description.trim() : null;
  if (status) updateData.status = status;
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
  if (goalId !== undefined) updateData.goalId = goalId; // Permite null explicitamente

  // Capturar o goalId antigo antes da atualização
  const oldTask = await prisma.task.findFirst({
    where: { id, userId },
    select: { goalId: true }
  });

  const task = await prisma.task.update({
    where: { id },
    data: updateData,
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      goal: {
        select: { id: true, title: true }
      }
    }
  });

  // Atualizar status das metas associadas, se aplicável
  if (status || goalId !== undefined) {
    // Atualizar o goal antigo (se tinha)
    if (oldTask?.goalId) {
      await updateGoalCompletionStatus(oldTask.goalId);
    }

    // Atualizar o goal novo (se tem)
    if (task.goalId) {
      await updateGoalCompletionStatus(task.goalId);
    }
  }

  res.json(task);
});

// DELETE /tasks/:id - Excluir tarefa
const deleteTask = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  // Verificar se a tarefa existe e PEGAR O GOALID
  const taskExists = await prisma.task.findFirst({
    where: { id, userId },
    select: { goalId: true } // ADICIONAR select
  });

  if (!taskExists) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }

  await prisma.task.delete({
    where: { id }
  });

  // ADICIONAR: Atualizar o goal se a task estava associada a um
  if (taskExists.goalId) {
    await updateGoalCompletionStatus(taskExists.goalId);
  }

  res.status(204).send();
});

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
