import { MoreVertical, Plus, Calendar } from 'lucide-react';
import { TaskItem } from '@/components/tasks/TaskItem';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import type { GoalWithRelations, TaskWithRelations } from '@/types';

interface GoalCardProps {
    goal: GoalWithRelations;
    onAddTask: () => void;
    onEditGoal: () => void;
    onDeleteGoal: () => void;
    onTaskClick: (task: TaskWithRelations) => void;
    onToggleTask: (taskId: string) => void;
    onDeleteTask: (taskId: string) => void;
}

export function GoalCard({
    goal,
    onAddTask,
    onEditGoal,
    onDeleteGoal,
    onTaskClick,
    onToggleTask,
    onDeleteTask,
}: GoalCardProps) {
    // Calculate progress
    const completedTasks = goal.tasks.filter((t) => t.status === 'COMPLETED').length;
    const totalTasks = goal.tasks.length;
    const progressPercentage =
        goal.target && goal.target > 0
            ? Math.min((completedTasks / goal.target) * 100, 100)
            : totalTasks > 0
                ? (completedTasks / totalTasks) * 100
                : 0;

    // Format deadline
    const formatDeadline = (date: Date | string) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadline = new Date(date);
        deadline.setHours(0, 0, 0, 0);
        const diffTime = deadline.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoje';
        if (diffDays === 1) return 'Amanhã';
        if (diffDays < 0) return `${Math.abs(diffDays)} dias atrasado`;

        return deadline.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    return (
        <div className="bg-white border border-[var(--color-border)] rounded-xl p-4 md:p-5 
                  shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.08)] 
                  transition-all duration-200">
            {/* Header */}
            <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0 pr-2">
                    <h2 className="text-lg md:text-xl font-semibold text-[var(--color-primary)] mb-2 break-words">
                        {goal.title}
                    </h2>
                    {goal.description && (
                        <p className="text-sm text-[var(--color-text-muted)] line-clamp-2">
                            {goal.description}
                        </p>
                    )}
                </div>

                {/* Three-dot menu */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="p-1 hover:bg-[var(--color-bg-light)] rounded transition-colors flex-shrink-0">
                            <MoreVertical className="h-5 w-5 text-[var(--color-text-muted)]" />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-[var(--color-bg-card)]">
                        <DropdownMenuItem onClick={onEditGoal} className="cursor-pointer">
                            Editar objetivo
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={onDeleteGoal}
                            className="cursor-pointer text-[var(--color-danger)]"
                        >
                            Excluir objetivo
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Progress Bar */}
            {(goal.target || totalTasks > 0) && (
                <div className="mt-4">
                    <div className="h-2 bg-[var(--color-border)] rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-[var(--color-primary-light)] to-[var(--color-success)] 
                       transition-all duration-500 ease-out"
                            style={{ width: `${progressPercentage}%` }}
                        />
                    </div>
                    <p className="text-xs text-[var(--color-text-muted)] text-right mt-2">
                        {completedTasks} de {goal.target || totalTasks} tarefas concluídas
                    </p>
                </div>
            )}

            {/* Deadline Badge */}
            {goal.deadline && (
                <div className="inline-flex items-center gap-1 bg-[var(--color-bg-light)] 
                      px-2 py-1 rounded mt-3">
                    <Calendar className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span className="text-xs text-[var(--color-text-muted)]">
                        {formatDeadline(goal.deadline)}
                    </span>
                </div>
            )}

            {/* Divider */}
            <hr className="border-[var(--color-border)] my-4" />

            {/* Add Task Button */}
            <Button
                onClick={onAddTask}
                variant="outline"
                className="w-full w-48 border-dashed border-[var(--color-primary)] text-[var(--color-primary)] 
                 bg-[var(--bg-card)] hover:bg-[var(--color-bg-light)] rounded-lg justify-start text-sm cursor-pointer"
            >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar tarefa
            </Button>

            {/* Tasks List */}
            {goal.tasks.length > 0 ? (
                <div className="mt-3 space-y-2">
                    {goal.tasks.map((task) => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onClick={() => onTaskClick(task as TaskWithRelations)}
                            onToggle={() => onToggleTask(task.id)}
                            onDelete={() => onDeleteTask(task.id)}
                        />
                    ))}
                </div>
            ) : (
                <div className="mt-6 text-center py-4">
                    <div className="text-4xl mb-2">📝</div>
                    <p className="text-sm text-[var(--color-text-muted)] italic">
                        Ainda sem tarefas. Adicione a primeira!
                    </p>
                </div>
            )}
        </div>
    );
}