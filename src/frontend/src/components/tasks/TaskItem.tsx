import { Check, Clock, Trash2 } from 'lucide-react';
import type { TaskWithRelations } from '@/types';

interface TaskItemProps {
    task: TaskWithRelations | { id: string; title: string; status: string; dueDate?: Date | string | null };
    onClick: () => void;
    onToggle: () => void;
    onDelete: () => void;
}

export function TaskItem({ task, onClick, onToggle, onDelete }: TaskItemProps) {
    const isCompleted = task.status === 'COMPLETED';

    // Determine due date status
    const getDueDateStatus = () => {
        if (!task.dueDate) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(task.dueDate);
        due.setHours(0, 0, 0, 0);
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'overdue';
        if (diffDays === 0) return 'today';
        return 'future';
    };

    const formatDueDate = () => {
        if (!task.dueDate) return null;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(task.dueDate);
        due.setHours(0, 0, 0, 0);
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Hoje';
        if (diffDays === 1) return 'Amanhã';
        if (diffDays < 0) {
            const absDays = Math.abs(diffDays);
            return `${absDays} dia${absDays > 1 ? 's' : ''} atrasado`;
        }

        return due.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    const dueDateStatus = getDueDateStatus();
    const dueDateText = formatDueDate();

    // Badge styling based on status
    const getBadgeClasses = () => {
        switch (dueDateStatus) {
            case 'overdue':
                return 'bg-[#FFF3F3] border-[var(--color-danger)] text-[var(--color-danger)]';
            case 'today':
                return 'bg-[#FFFBF0] border-[var(--color-accent)] text-[#B8860B]';
            default:
                return 'bg-white border-[var(--color-border)] text-[var(--color-text-muted)]';
        }
    };

    return (
        <div
            className={`
        flex items-start gap-3 p-3 bg-[#FAFAFA] border border-[var(--color-border)] 
        rounded-lg hover:border-[var(--color-primary)] hover:shadow-[0_2px_4px_rgba(0,0,0,0.08)] 
        transition-all duration-200
        ${isCompleted ? 'opacity-70' : ''}
      `}
        >
            {/* Checkbox */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onToggle();
                }}
                className={`
          mt-0.5 w-6 h-6 rounded-full border-2 flex-shrink-0 transition-all flex items-center 
          justify-center hover:bg-[var(--color-bg-light)]
          ${isCompleted
                        ? 'bg-[var(--color-success)] border-[var(--color-success)]'
                        : 'border-[var(--color-primary)]'
                    }
        `}
            >
                {isCompleted && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
            </button>

            {/* Content */}
            <div className="flex-1 min-w-0 cursor-pointer" onClick={onClick}>
                <h4
                    className={`
            text-sm md:text-base mb-1 font-medium break-words
            ${isCompleted
                            ? 'line-through text-[var(--color-text-muted)]'
                            : 'text-[var(--color-text)]'
                        }
          `}
                >
                    {task.title}
                </h4>

                {/* Due Date Badge */}
                {dueDateText && (
                    <div
                        className={`
              inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs
              ${getBadgeClasses()}
            `}
                    >
                        <Clock className="h-3 w-3" />
                        <span>{dueDateText}</span>
                    </div>
                )}
            </div>

            {/* Delete Button */}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                }}
                className="flex-shrink-0 p-1.5 rounded hover:bg-[#FFF3F3] transition-colors group"
            >
                <Trash2 className="h-4 w-4 text-[var(--color-secondary)] group-hover:text-[var(--color-danger)]" />
            </button>
        </div>
    );
}