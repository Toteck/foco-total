import { api } from './api';
import {
    GoalWithRelations,
    CreateGoalDTO,
    UpdateGoalDTO,
    GoalFilters,
    TaskWithRelations,
} from '@/types';

export const goalService = {
    /**
     * Listar todas as metas (com filtro opcional por userId)
     */
    getGoals: async (filters?: GoalFilters): Promise<GoalWithRelations[]> => {
        const params: Record<string, string> = {};
        if (filters?.userId) params.userId = filters.userId;

        return api.get<GoalWithRelations[]>('/goals', params);
    },

    /**
     * Buscar meta específica por ID
     */
    getGoalById: async (id: string): Promise<GoalWithRelations> => {
        return api.get<GoalWithRelations>(`/goals/${id}`);
    },

    /**
     * Criar nova meta
     */
    createGoal: async (goalData: CreateGoalDTO): Promise<GoalWithRelations> => {
        return api.post<GoalWithRelations>('/goals', goalData);
    },

    /**
     * Atualizar meta existente
     */
    updateGoal: async (id: string, goalData: UpdateGoalDTO): Promise<GoalWithRelations> => {
        return api.patch<GoalWithRelations>(`/goals/${id}`, goalData);
    },

    /**
     * Excluir meta
     */
    deleteGoal: async (id: string): Promise<null> => {
        return api.delete(`/goals/${id}`);
    },

    /**
     * Listar tarefas de uma meta específica
     */
    getGoalTasks: async (goalId: string): Promise<TaskWithRelations[]> => {
        return api.get<TaskWithRelations[]>(`/goals/${goalId}/tasks`);
    },

    /**
     * Marcar meta como completa
     */
    completeGoal: async (id: string): Promise<GoalWithRelations> => {
        return api.patch<GoalWithRelations>(`/goals/${id}`, { completed: true });
    },

    /**
     * Marcar meta como incompleta
     */
    uncompleteGoal: async (id: string): Promise<GoalWithRelations> => {
        return api.patch<GoalWithRelations>(`/goals/${id}`, { completed: false });
    },
};