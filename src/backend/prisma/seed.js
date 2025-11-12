const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seed do banco de dados...\n');

  // Limpar dados existentes (opcional - cuidado em produção!)
  await prisma.task.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.user.deleteMany();

  // Criar usuário de exemplo
  const user = await prisma.user.create({
    data: {
      name: 'João Silva',
      email: 'joao@exemplo.com',
      password: '$2a$10$dummyHashPasswordExample123456', // Use bcrypt em produção
    },
  });

  console.log('✅ Usuário criado:', user);

  // Criar tarefas de exemplo
  const task1 = await prisma.task.create({
    data: {
      title: 'Adicionar Prisma ao projeto',
      description: 'Aprender os conceitos básicos do Prisma',
      status: 'PENDING',
      userId: user.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Criar API REST',
      description: 'Desenvolver endpoints de CRUD',
      status: 'COMPLETED',
      dueDate: new Date('2025-11-15'),
      userId: user.id,
    },
  });

  console.log('✅ Tarefas criadas:', task1.title, ',', task2.title);

  // Criar meta de exemplo
  const goal = await prisma.goal.create({
    data: {
      title: 'Concluir 10 tarefas esta semana',
      description: 'Meta de produtividade semanal',
      target: 10,
      current: 1,
      deadline: new Date('2025-11-18'),
      userId: user.id,
    },
  });

  console.log('✅ Meta criada:', goal.title);

  console.log('\n🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });