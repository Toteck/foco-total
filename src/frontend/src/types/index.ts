// Enums
export enum Status {
    PENDING = 'PENDING',
    COMPLETED = 'COMPLETED',
}

// Models base
export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    dueDate: Date | null;
    status: Status;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
    goalId: string | null;
}

export interface Goal {
    id: string;
    title: string;
    description: string | null;
    target: number;
    current: number;
    deadline: Date | null;
    completed: boolean;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
}

// Models com relações
export interface TaskWithRelations extends Task {
    user: Pick<User, 'id' | 'name' | 'email'>;
    goal: Pick<Goal, 'id' | 'title'> | null;
}

export interface GoalWithRelations extends Goal {
    user: Pick<User, 'id' | 'name' | 'email'>;
    tasks: Pick<Task, 'id' | 'title' | 'status' | 'createdAt' | 'goalId'>[];
}

// DTOs
export interface CreateTaskDTO {
    title: string;
    description?: string | null;
    status?: Status;
    dueDate?: string | null;
    userId: string;
    goalId?: string | null;
}

export interface UpdateTaskDTO {
    title?: string;
    description?: string | null;
    status?: Status;
    dueDate?: string | null;
    goalId?: string | null;
}

export interface CreateGoalDTO {
    title: string;
    description?: string | null;
    target?: number;
    deadline?: string | null;
    userId: string;
}

export interface UpdateGoalDTO {
    title?: string;
    description?: string | null;
    target?: number;
    current?: number;
    deadline?: string | null;

}

// Filtros
export interface TaskFilters {
    userId?: string;
    status?: Status;
    goalId?: string;
}

export interface GoalFilters {
    userId?: string;
}

// Filtros para busca de goals
export interface GoalSearchFilters {
    q?: string; // Query de busca (título)
    status?: 'all' | 'completed' | 'pending'; // Status do goal
}

// Erro da API
export interface ApiErrorData {
    error: string;
    [key: string]: any;
}