const { PrismaClient } = require('@prisma/client');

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

// GET /tasks - Listar todas as tarefas
const getTasks = async (req, res) => {
  const { userId, status } = req.query;
  
  // Validar status se fornecido
  if (status && !['PENDING', 'COMPLETED'].includes(status)) {
    return res.status(400).json({ error: 'O campo "status" deve ser "PENDING" ou "COMPLETED"' });
  }
  
  const tasks = await prisma.task.findMany({
    where: {
      ...(userId && { userId }),
      ...(status && { status })
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
  
  res.json(tasks);
};

// GET /tasks/:id - Buscar tarefa por ID
const getTaskById = async (req, res) => {
  const { id } = req.params;
  
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });
  
  if (!task) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  res.json(task);
};

// POST /tasks - Criar nova tarefa
const createTask = async (req, res) => {
  const { title, description, status, dueDate, userId } = req.body;
  
  // Validações
  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'O campo "title" é obrigatório e não pode estar vazio' });
  }
  
  if (!userId || userId.trim() === '') {
    return res.status(400).json({ error: 'O campo "userId" é obrigatório' });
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
  
  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: description ? description.trim() : null,
      status: status || 'PENDING',
      dueDate: dueDate ? new Date(dueDate) : null,
      userId
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });
  
  res.status(201).json(task);
};

// PATCH /tasks/:id - Atualizar tarefa
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status, dueDate } = req.body;
  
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
  const taskExists = await prisma.task.findUnique({ where: { id } });
  if (!taskExists) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(title && { title: title.trim() }),
      ...(description !== undefined && { description: description ? description.trim() : null }),
      ...(status && { status }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null })
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });
  
  res.json(task);
};

// DELETE /tasks/:id - Excluir tarefa
const deleteTask = async (req, res) => {
  const { id } = req.params;
  
  // Verificar se a tarefa existe
  const taskExists = await prisma.task.findUnique({ where: { id } });
  if (!taskExists) {
    return res.status(404).json({ error: 'Tarefa não encontrada' });
  }
  
  await prisma.task.delete({
    where: { id }
  });
  
  res.status(204).send();
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
