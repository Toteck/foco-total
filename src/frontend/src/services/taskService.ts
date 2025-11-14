import { api } from './api';
import {
    TaskWithRelations,
    CreateTaskDTO,
    UpdateTaskDTO,
    TaskFilters,
    Status,
} from '@/types';

export const taskService = {
    /**
     * Listar todas as tarefas (com filtros opcionais)
     */
    getTasks: async (filters?: TaskFilters): Promise<TaskWithRelations[]> => {
        const params: Record<string, string> = {};
        if (filters?.userId) params.userId = filters.userId;
        if (filters?.status) params.status = filters.status;
        if (filters?.goalId) params.goalId = filters.goalId;

        return api.get<TaskWithRelations[]>('/tasks', params);
    },

    /**
     * Buscar tarefa específica por ID
     */
    getTaskById: async (id: string): Promise<TaskWithRelations> => {
        return api.get<TaskWithRelations>(`/tasks/${id}`);
    },

    /**
     * Criar nova tarefa
     */
    createTask: async (taskData: CreateTaskDTO): Promise<TaskWithRelations> => {
        return api.post<TaskWithRelations>('/tasks', taskData);
    },

    /**
     * Atualizar tarefa existente
     */
    updateTask: async (id: string, taskData: UpdateTaskDTO): Promise<TaskWithRelations> => {
        return api.patch<TaskWithRelations>(`/tasks/${id}`, taskData);
    },

    /**
     * Excluir tarefa
     */
    deleteTask: async (id: string): Promise<null> => {
        return api.delete(`/tasks/${id}`);
    },

    /**
     * Marcar tarefa como completa
     */
    completeTask: async (id: string): Promise<TaskWithRelations> => {
        return api.patch<TaskWithRelations>(`/tasks/${id}`, { status: Status.COMPLETED });
    },

    /**
     * Marcar tarefa como pendente
     */
    uncompleteTask: async (id: string): Promise<TaskWithRelations> => {
        return api.patch<TaskWithRelations>(`/tasks/${id}`, { status: Status.PENDING });
    },
};