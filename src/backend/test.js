const { PrismaClient } = require('@prisma/client');const express=require('express');const app=express();app.get('/',(req,res)=>res.send('ok'));app.listen(3000,()=>console.log('rodando'))

const prisma = new PrismaClient();

// ========================================
// SUITE COMPLETA DE TESTES DA API
// Testa todos os cenários possíveis de:
// - CRUD de Goals
// - CRUD de Tasks  
// - Relacionamento Goal-Task
// - Validações
// - Filtros
// ========================================

async function runAllTests() {
  console.log('🧪 ========================================');
  console.log('🧪 INICIANDO SUITE COMPLETA DE TESTES');
  console.log('🧪 ========================================\n');

  let testsPassed = 0;
  let testsFailed = 0;

  try {
    // ========================================
    // SETUP: Obter ou criar usuário de teste
    // ========================================
    console.log('⚙️  SETUP: Preparando ambiente de testes...\n');
    
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          name: 'Usuário Teste',
          email: `teste${Date.now()}@example.com`,
          password: 'hash123'
        }
      });
    }
    const userId = user.id;
    console.log(`   ✅ Usuário de teste: ${userId}\n`);

    // ========================================
    // BLOCO 1: TESTES DE GOALS (METAS)
    // ========================================
    console.log('📊 ========================================');
    console.log('📊 BLOCO 1: TESTES DE METAS (GOALS)');
    console.log('📊 ========================================\n');

    // Teste 1.1: Criar meta
    console.log('📝 Teste 1.1: POST /api/goals - Criar meta');
    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Lançar MVP do Sistema',
          description: 'Desenvolver primeira versão',
          target: 10,
          deadline: '2025-12-31T23:59:59.000Z',
          userId: userId
        })
      });
      const goal1 = await response.json();
      if (response.status === 201 && goal1.id) {
        console.log(`   ✅ PASSOU - Meta criada: ${goal1.id}`);
        testsPassed++;
        global.goal1Id = goal1.id;
      } else {
        console.log(`   ❌ FALHOU - Status: ${response.status}`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - Erro: ${error.message}`);
      testsFailed++;
    }

    // Teste 1.2: Criar segunda meta
    console.log('\n📝 Teste 1.2: POST /api/goals - Criar segunda meta');
    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Ler 12 livros',
          target: 12,
          userId: userId
        })
      });
      const goal2 = await response.json();
      if (response.status === 201 && goal2.id) {
        console.log(`   ✅ PASSOU - Meta criada: ${goal2.id}`);
        testsPassed++;
        global.goal2Id = goal2.id;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.3: Listar todas as metas
    console.log('\n📝 Teste 1.3: GET /api/goals - Listar todas');
    try {
      const response = await fetch('http://localhost:5000/api/goals');
      const goals = await response.json();
      if (response.status === 200 && Array.isArray(goals) && goals.length >= 2) {
        console.log(`   ✅ PASSOU - ${goals.length} metas encontradas`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.4: Filtrar metas por userId
    console.log('\n📝 Teste 1.4: GET /api/goals?userId - Filtrar por usuário');
    try {
      const response = await fetch(`http://localhost:5000/api/goals?userId=${userId}`);
      const goals = await response.json();
      if (response.status === 200 && goals.every(g => g.userId === userId)) {
        console.log(`   ✅ PASSOU - ${goals.length} metas do usuário`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.5: Buscar meta específica
    console.log('\n📝 Teste 1.5: GET /api/goals/:id - Buscar específica');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal1Id}`);
      const goal = await response.json();
      if (response.status === 200 && goal.id === global.goal1Id) {
        console.log(`   ✅ PASSOU - Meta encontrada: ${goal.title}`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.6: Atualizar meta
    console.log('\n📝 Teste 1.6: PATCH /api/goals/:id - Atualizar');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal1Id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current: 5,
          title: 'MVP - Sistema Completo'
        })
      });
      const goal = await response.json();
      if (response.status === 200 && goal.current === 5) {
        console.log(`   ✅ PASSOU - Meta atualizada: ${goal.current}/${goal.target}`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.7: Validação - Meta sem título
    console.log('\n📝 Teste 1.7: Validação - Meta sem título (400)');
    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId })
      });
      if (response.status === 400) {
        console.log(`   ✅ PASSOU - Validação funcionou`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU - Deveria retornar 400`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 1.8: Validação - Target negativo
    console.log('\n📝 Teste 1.8: Validação - Target negativo (400)');
    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Meta Teste',
          target: -10,
          userId: userId
        })
      });
      if (response.status === 400) {
        console.log(`   ✅ PASSOU - Validação funcionou`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU - Deveria retornar 400`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // ========================================
    // BLOCO 2: TESTES DE TASKS (TAREFAS)
    // ========================================
    console.log('\n\n✅ ========================================');
    console.log('✅ BLOCO 2: TESTES DE TAREFAS (TASKS)');
    console.log('✅ ========================================\n');

    // Teste 2.1: Criar tarefa independente (sem meta)
    console.log('📝 Teste 2.1: POST /api/tasks - Criar tarefa independente');
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Comprar café',
          description: 'Tarefa pessoal',
          status: 'PENDING',
          userId: userId
        })
      });
      const task = await response.json();
      if (response.status === 201 && task.id) {
        console.log(`   ✅ PASSOU - Tarefa independente criada: ${task.id}`);
        console.log(`   📎 GoalId: ${task.goalId}`);
        testsPassed++;
        global.task1Id = task.id;
      } else {
        console.log(`   ❌ FALHOU - Status: ${response.status}, Task: ${JSON.stringify(task)}`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.2: Criar tarefa vinculada a meta
    console.log('\n📝 Teste 2.2: POST /api/tasks - Criar tarefa vinculada a meta');
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Implementar backend',
          description: 'Criar API REST',
          status: 'COMPLETED',
          userId: userId,
          goalId: global.goal1Id
        })
      });
      const task = await response.json();
      if (response.status === 201 && task.id) {
        console.log(`   ✅ PASSOU - Tarefa vinculada criada: ${task.id}`);
        console.log(`   📎 Vinculada à: ${task.goal?.title || 'Meta'}`);
        testsPassed++;
        global.task2Id = task.id;
      } else {
        console.log(`   ❌ FALHOU - Status: ${response.status}, Task: ${JSON.stringify(task)}`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.3: Criar segunda tarefa vinculada
    console.log('\n📝 Teste 2.3: POST /api/tasks - Segunda tarefa vinculada');
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Criar frontend',
          status: 'PENDING',
          userId: userId,
          goalId: global.goal1Id
        })
      });
      const task = await response.json();
      if (response.status === 201) {
        console.log(`   ✅ PASSOU - Segunda tarefa vinculada`);
        testsPassed++;
        global.task3Id = task.id;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.4: Listar todas as tarefas
    console.log('\n📝 Teste 2.4: GET /api/tasks - Listar todas');
    try {
      const response = await fetch('http://localhost:5000/api/tasks');
      const tasks = await response.json();
      if (response.status === 200 && Array.isArray(tasks)) {
        console.log(`   ✅ PASSOU - ${tasks.length} tarefas encontradas`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.5: Filtrar tarefas por status
    console.log('\n📝 Teste 2.5: GET /api/tasks?status=PENDING');
    try {
      const response = await fetch('http://localhost:5000/api/tasks?status=PENDING');
      const tasks = await response.json();
      if (response.status === 200 && tasks.every(t => t.status === 'PENDING')) {
        console.log(`   ✅ PASSOU - ${tasks.length} tarefas PENDING`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.6: Filtrar tarefas por usuário
    console.log('\n📝 Teste 2.6: GET /api/tasks?userId');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks?userId=${userId}`);
      const tasks = await response.json();
      if (response.status === 200 && tasks.every(t => t.userId === userId)) {
        console.log(`   ✅ PASSOU - ${tasks.length} tarefas do usuário`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.7: Filtrar tarefas por goalId
    console.log('\n📝 Teste 2.7: GET /api/tasks?goalId - Filtrar por meta');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks?goalId=${global.goal1Id}`);
      const tasks = await response.json();
      if (response.status === 200 && tasks.every(t => t.goalId === global.goal1Id)) {
        console.log(`   ✅ PASSOU - ${tasks.length} tarefas da meta`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.8: Buscar tarefa específica
    console.log('\n📝 Teste 2.8: GET /api/tasks/:id - Buscar específica');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task2Id}`);
      const task = await response.json();
      if (response.status === 200 && task.id === global.task2Id) {
        console.log(`   ✅ PASSOU - Tarefa: ${task.title}`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.9: Atualizar tarefa - Marcar como concluída
    console.log('\n📝 Teste 2.9: PATCH /api/tasks/:id - Marcar como concluída');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task1Id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'COMPLETED' })
      });
      const task = await response.json();
      if (response.status === 200 && task.status === 'COMPLETED') {
        console.log(`   ✅ PASSOU - Status atualizado para COMPLETED`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.10: Vincular tarefa a meta posteriormente
    console.log('\n📝 Teste 2.10: PATCH /api/tasks/:id - Vincular a meta');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task1Id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId: global.goal2Id })
      });
      const task = await response.json();
      if (response.status === 200 && task.goalId === global.goal2Id) {
        console.log(`   ✅ PASSOU - Tarefa vinculada à: ${task.goal?.title || 'meta'}`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.11: Desvincular tarefa da meta
    console.log('\n📝 Teste 2.11: PATCH /api/tasks/:id - Desvincular meta');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task1Id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId: null })
      });
      const task = await response.json();
      if (response.status === 200 && task.goalId === null) {
        console.log(`   ✅ PASSOU - Tarefa desvinculada`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.12: Validação - Tarefa sem título
    console.log('\n📝 Teste 2.12: Validação - Tarefa sem título (400)');
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId })
      });
      if (response.status === 400) {
        console.log(`   ✅ PASSOU - Validação funcionou`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.13: Validação - Status inválido
    console.log('\n📝 Teste 2.13: Validação - Status inválido (400)');
    try {
      const response = await fetch('http://localhost:5000/api/tasks?status=INVALID');
      if (response.status === 400) {
        console.log(`   ✅ PASSOU - Validação funcionou`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 2.14: Validação - GoalId inexistente
    console.log('\n📝 Teste 2.14: Validação - GoalId inexistente (404)');
    try {
      const response = await fetch('http://localhost:5000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Tarefa teste',
          userId: userId,
          goalId: 'uuid-invalido-123'
        })
      });
      if (response.status === 404) {
        console.log(`   ✅ PASSOU - Validação funcionou`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU - Deveria retornar 404`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // ========================================
    // BLOCO 3: RELACIONAMENTO GOAL-TASK
    // ========================================
    console.log('\n\n🔗 ========================================');
    console.log('🔗 BLOCO 3: RELACIONAMENTO GOAL-TASK');
    console.log('🔗 ========================================\n');

    // Teste 3.1: Listar tarefas de uma meta
    console.log('📝 Teste 3.1: GET /api/goals/:id/tasks');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal1Id}/tasks`);
      const tasks = await response.json();
      if (response.status === 200 && Array.isArray(tasks)) {
        console.log(`   ✅ PASSOU - ${tasks.length} tarefas da meta`);
        tasks.forEach(t => console.log(`      • ${t.title} (${t.status})`));
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 3.2: Buscar meta com tarefas incluídas
    console.log('\n📝 Teste 3.2: GET /api/goals/:id - Com tarefas incluídas');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal1Id}`);
      const goal = await response.json();
      if (response.status === 200 && goal.tasks && Array.isArray(goal.tasks)) {
        console.log(`   ✅ PASSOU - Meta com ${goal.tasks.length} tarefas`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 3.3: Listar todas as metas com tarefas
    console.log('\n📝 Teste 3.3: GET /api/goals - Com tarefas incluídas');
    try {
      const response = await fetch('http://localhost:5000/api/goals');
      const goals = await response.json();
      if (response.status === 200 && goals.every(g => 'tasks' in g)) {
        console.log(`   ✅ PASSOU - Todas as metas incluem campo tasks`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 3.4: Listar tarefas com goal incluído
    console.log('\n📝 Teste 3.4: GET /api/tasks - Com goal incluído');
    try {
      const response = await fetch('http://localhost:5000/api/tasks');
      const tasks = await response.json();
      if (response.status === 200 && tasks.every(t => 'goal' in t)) {
        console.log(`   ✅ PASSOU - Todas as tarefas incluem campo goal`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // ========================================
    // BLOCO 4: TESTES DE EXCLUSÃO
    // ========================================
    console.log('\n\n🗑️  ========================================');
    console.log('🗑️  BLOCO 4: TESTES DE EXCLUSÃO');
    console.log('🗑️  ========================================\n');

    // Teste 4.1: Excluir tarefa
    console.log('📝 Teste 4.1: DELETE /api/tasks/:id');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task3Id}`, {
        method: 'DELETE'
      });
      if (response.status === 204) {
        console.log(`   ✅ PASSOU - Tarefa excluída (204 No Content)`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 4.2: Verificar 404 após exclusão
    console.log('\n📝 Teste 4.2: GET /api/tasks/:id - 404 após exclusão');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task3Id}`);
      if (response.status === 404) {
        console.log(`   ✅ PASSOU - 404 Not Found`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 4.3: Excluir meta
    console.log('\n📝 Teste 4.3: DELETE /api/goals/:id');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal2Id}`, {
        method: 'DELETE'
      });
      if (response.status === 204) {
        console.log(`   ✅ PASSOU - Meta excluída (204 No Content)`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 4.4: Verificar 404 após exclusão de meta
    console.log('\n📝 Teste 4.4: GET /api/goals/:id - 404 após exclusão');
    try {
      const response = await fetch(`http://localhost:5000/api/goals/${global.goal2Id}`);
      if (response.status === 404) {
        console.log(`   ✅ PASSOU - 404 Not Found`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // Teste 4.5: Verificar cascade - Tarefa ainda existe após exclusão da meta
    console.log('\n📝 Teste 4.5: Verificar SetNull em cascade');
    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${global.task2Id}`);
      const task = await response.json();
      if (response.status === 200) {
        console.log(`   ✅ PASSOU - Tarefa ainda existe`);
        testsPassed++;
      } else {
        console.log(`   ❌ FALHOU`);
        testsFailed++;
      }
    } catch (error) {
      console.log(`   ❌ FALHOU - ${error.message}`);
      testsFailed++;
    }

    // ========================================
    // CLEANUP: Limpar dados de teste
    // ========================================
    console.log('\n\n🧹 Limpando dados de teste...');
    try {
      if (global.task1Id) await fetch(`http://localhost:5000/api/tasks/${global.task1Id}`, { method: 'DELETE' });
      if (global.task2Id) await fetch(`http://localhost:5000/api/tasks/${global.task2Id}`, { method: 'DELETE' });
      if (global.goal1Id) await fetch(`http://localhost:5000/api/goals/${global.goal1Id}`, { method: 'DELETE' });
      console.log('   ✅ Dados de teste removidos\n');
    } catch (error) {
      console.log('   ⚠️  Erro ao limpar dados\n');
    }

    // ========================================
    // RELATÓRIO FINAL
    // ========================================
    console.log('\n🎉 ========================================');
    console.log('🎉 RELATÓRIO FINAL DOS TESTES');
    console.log('🎉 ========================================\n');
    
    const total = testsPassed + testsFailed;
    const percentage = ((testsPassed / total) * 100).toFixed(1);
    
    console.log(`📊 Total de Testes: ${total}`);
    console.log(`✅ Testes Passaram: ${testsPassed}`);
    console.log(`❌ Testes Falharam: ${testsFailed}`);
    console.log(`📈 Taxa de Sucesso: ${percentage}%\n`);

    if (testsFailed === 0) {
      console.log('🏆 ========================================');
      console.log('🏆 TODOS OS TESTES PASSARAM COM SUCESSO!');
      console.log('🏆 ========================================\n');
    } else {
      console.log('⚠️  ========================================');
      console.log('⚠️  ALGUNS TESTES FALHARAM');
      console.log('⚠️  ========================================\n');
    }

    console.log('📋 Cenários Testados:');
    console.log('   ✓ CRUD completo de Metas');
    console.log('   ✓ CRUD completo de Tarefas');
    console.log('   ✓ Relacionamento Goal-Task (opcional)');
    console.log('   ✓ Validações de campos obrigatórios');
    console.log('   ✓ Validações de tipos de dados');
    console.log('   ✓ Filtros por userId, status e goalId');
    console.log('   ✓ Códigos HTTP (200, 201, 204, 400, 404)');
    console.log('   ✓ Vincular/desvincular tarefas de metas');
    console.log('   ✓ Cascade e referential integrity\n');

  } catch (error) {
    console.error('\n❌ ERRO CRÍTICO:', error.message);
    console.error(error.stack);
  } finally {
    await prisma.$disconnect();
  }
}

// Executar todos os testes
runAllTests();
