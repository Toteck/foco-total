'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TopHeader } from '@/components/layout/TopHeader';
import { GoalCard } from '@/components/goals/GoalCard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { GoalModal } from '@/components/goals/GoalModal';
import { DeleteDialog } from '@/components/layout/DeleteDialog';
import { goalService } from '@/services/goalService';
import { taskService } from '@/services/taskService';
import { logout } from '@/services/authService';
import type { GoalWithRelations, TaskWithRelations, CreateTaskDTO, UpdateTaskDTO, CreateGoalDTO, UpdateGoalDTO, Status } from '@/types';
import { SearchBar } from '@/components/layout/SearchBar';

type DeleteType = { type: 'tarefa' | 'objetivo'; id: string; goalId?: string } | null;

export default function TasksPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [goals, setGoals] = useState<GoalWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(null);
  const [selectedGoal, setSelectedGoal] = useState<GoalWithRelations | null>(null);
  const [currentGoalId, setCurrentGoalId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteType>(null);

  // Estados do SearchBar
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");


  // Carregar usuário do localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      router.push('/login');
    }
  }, [router]);

  // Carregar goals ao montar componente
  useEffect(() => {
    if (user) {
      loadGoals();
    }
  }, [user]);

  // ✅ NOVO: Buscar apenas quando o filtro de status mudar
  useEffect(() => {
    if (user) {
      handleSearch();
    }
  }, [statusFilter]);

  const loadGoals = async () => {
    try {
      setIsLoading(true);
      const data = await goalService.getGoals({ userId: user?.id });
      setGoals(data);
    } catch (error) {
      console.error('Erro ao carregar objetivos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Função de busca manual
  const handleSearch = async () => {
    try {
      setIsLoading(true);

      // Se não tem busca e filtro está em "all", carrega tudo
      if (!searchQuery.trim() && statusFilter === 'all') {
        const data = await goalService.getGoals({ userId: user?.id });
        setGoals(data);
        return;
      }

      // Caso contrário, usa o endpoint de busca
      const data = await goalService.searchGoals({
        q: searchQuery.trim() || undefined,
        status: statusFilter as 'all' | 'completed' | 'pending'
      });

      setGoals(data);
    } catch (err: any) {
      console.error('Erro ao buscar goals:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ Handler para Enter no input
  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleLogout = () => {
    logout();
  };

  const handleAddGoal = () => {
    setSelectedGoal(null);
    setGoalModalOpen(true);
  };

  const handleEditGoal = (goal: GoalWithRelations) => {
    setSelectedGoal(goal);
    setGoalModalOpen(true);
  };

  const handleSaveGoal = async (goalData: Partial<GoalWithRelations>) => {
    try {
      if (selectedGoal) {
        // Atualizar objetivo existente
        const updateData: UpdateGoalDTO = {
          title: goalData.title,
          description: goalData.description,
          target: goalData.target,
          deadline: goalData.deadline ? new Date(goalData.deadline).toISOString() : null,
        };
        await goalService.updateGoal(selectedGoal.id, updateData);
      } else {
        // Criar novo objetivo
        const createData: CreateGoalDTO = {
          title: goalData.title!,
          description: goalData.description,
          target: goalData.target,
          deadline: goalData.deadline ? new Date(goalData.deadline).toISOString() : null,
          userId: user!.id,
        };
        await goalService.createGoal(createData);
      }
      await handleSearch(); // ✅ Usar handleSearch em vez de loadGoals
      setGoalModalOpen(false);
    } catch (error) {
      console.error('Erro ao salvar objetivo:', error);
    }
  };

  const handleDeleteGoal = (goalId: string) => {
    setDeleteTarget({ type: 'objetivo', id: goalId });
    setDeleteDialogOpen(true);
  };

  const confirmDeleteGoal = async () => {
    if (deleteTarget?.type === 'objetivo') {
      try {
        await goalService.deleteGoal(deleteTarget.id);
        await handleSearch(); // ✅ Usar handleSearch em vez de loadGoals
      } catch (error) {
        console.error('Erro ao excluir objetivo:', error);
      }
    }
  };

  const handleAddTask = (goalId: string) => {
    setCurrentGoalId(goalId);
    setSelectedTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: TaskWithRelations) => {
    setSelectedTask(task);
    setCurrentGoalId(task.goalId || null);
    setTaskModalOpen(true);
  };

  const handleSaveTask = async (taskData: Partial<TaskWithRelations>) => {
    const goalId = currentGoalId;
    if (!goalId) return;

    try {
      if (selectedTask) {
        // Atualizar tarefa existente
        const updateData: UpdateTaskDTO = {
          title: taskData.title,
          description: taskData.description,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString() : null,
          goalId: goalId,
        };
        await taskService.updateTask(selectedTask.id, updateData);
      } else {
        // Criar nova tarefa
        const createData: CreateTaskDTO = {
          title: taskData.title!,
          description: taskData.description,
          dueDate: taskData.dueDate ? new Date(taskData.dueDate).toISOString() : null,
          userId: user!.id,
          goalId: goalId,
        };
        await taskService.createTask(createData);
      }
      await handleSearch(); // ✅ Usar handleSearch em vez de loadGoals
      setTaskModalOpen(false);
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);
    }
  };

  const handleToggleTask = async (goalId: string, taskId: string) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      const task = goal?.tasks.find(t => t.id === taskId);

      if (task) {
        if (task.status === 'COMPLETED') {
          await taskService.uncompleteTask(taskId);
        } else {
          await taskService.completeTask(taskId);
        }
        await handleSearch(); // ✅ Usar handleSearch em vez de loadGoals
      }
    } catch (error) {
      console.error('Erro ao atualizar status da tarefa:', error);
    }
  };

  const handleDeleteTask = (goalId: string, taskId: string) => {
    setDeleteTarget({ type: 'tarefa', id: taskId, goalId });
    setDeleteDialogOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (deleteTarget?.type === 'tarefa') {
      try {
        await taskService.deleteTask(deleteTarget.id);
        await handleSearch(); // ✅ Usar handleSearch em vez de loadGoals
      } catch (error) {
        console.error('Erro ao excluir tarefa:', error);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (deleteTarget?.type === 'objetivo') {
      await confirmDeleteGoal();
    } else if (deleteTarget?.type === 'tarefa') {
      await confirmDeleteTask();
    }
    setDeleteDialogOpen(false);
    setDeleteTarget(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg-light)] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className="text-[var(--color-text-muted)]">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg-light)]">
      {/* Top Header */}
      <TopHeader userName={user?.name || 'Usuário'} onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-6 pt-24 pb-8">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <h1 className="text-[28px] font-semibold text-[var(--color-primary)]">
            Meus Objetivos
          </h1>
          <Button
            onClick={handleAddGoal}
            className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] 
                     transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow-md 
                     rounded-lg px-6 md:max-w-[240px] hover:scale-[1.02]"
          >
            <Plus className="h-5 w-5 mr-2" />
            Adicionar Objetivo
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-5">
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            onSearch={handleSearch}
            onKeyPress={handleSearchKeyPress}
          />
        </div>

        {/* Goals List */}
        {goals.length > 0 ? (
          <div className="space-y-6">
            {goals.map((goal) => (
              <GoalCard
                key={goal.id}
                goal={goal}
                onAddTask={() => handleAddTask(goal.id)}
                onEditGoal={() => handleEditGoal(goal)}
                onDeleteGoal={() => handleDeleteGoal(goal.id)}
                onTaskClick={handleEditTask}
                onToggleTask={(taskId) => handleToggleTask(goal.id, taskId)}
                onDeleteTask={(taskId) => handleDeleteTask(goal.id, taskId)}
              />
            ))}
          </div>
        ) : (
          // Empty State
          <div className="flex flex-col items-center justify-center py-16 px-6 max-w-md mx-auto text-center">
            <div className="text-7xl mb-6">🎯</div>
            <h2 className="text-xl font-semibold text-[var(--color-text)] mb-3">
              Nenhum objetivo criado
            </h2>
            <p className="text-sm text-[var(--color-text-muted)] mb-6">
              Comece criando seu primeiro objetivo e adicione tarefas para alcançá-lo
            </p>
            <Button
              onClick={handleAddGoal}
              className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] 
                       transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow-md rounded-lg"
            >
              <Plus className="h-5 w-5 mr-2" />
              Criar primeiro objetivo
            </Button>
          </div>
        )}
      </main>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        task={selectedTask}
        onSave={handleSaveTask}
      />

      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onSave={handleSaveGoal}
        goal={selectedGoal}
      />

      <DeleteDialog
        isOpen={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        itemType={deleteTarget?.type || 'tarefa'}
      />
    </div>
  );
}