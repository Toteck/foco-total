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
     * Buscar e filtrar metas por título e status
     */
    searchGoals: async (filters?: {
        q?: string;
        status?: 'all' | 'completed' | 'pending';
    }): Promise<GoalWithRelations[]> => {
        const params: Record<string, string> = {};

        // Adicionar query de busca (se fornecida)
        if (filters?.q && filters.q.trim() !== '') {
            params.q = filters.q.trim();
        }

        // Adicionar filtro de status (se fornecido e diferente de 'all')
        if (filters?.status && filters.status !== 'all') {
            params.status = filters.status;
        }

        return api.get<GoalWithRelations[]>('/goals/search', params);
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
}