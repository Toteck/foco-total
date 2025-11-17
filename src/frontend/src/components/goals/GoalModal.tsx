import { useState, useEffect } from 'react';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { GoalWithRelations } from '@/types';

interface GoalModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (goal: {
        title: string;
        description: string | null;
        target: number;
        deadline: Date | null;
    }) => void;
    goal?: GoalWithRelations | null;
}

export function GoalModal({ isOpen, onClose, onSave, goal }: GoalModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [target, setTarget] = useState<number>(0);
    const [deadline, setDeadline] = useState<Date | undefined>(undefined);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (goal) {
            setTitle(goal.title);
            setDescription(goal.description || '');
            setTarget(goal.target);
            setDeadline(goal.deadline ? new Date(goal.deadline) : undefined);
        } else {
            // Limpar formulário ao criar novo
            setTitle('');
            setDescription('');
            setTarget(0);
            setDeadline(undefined);
        }

    }, [goal]);

    useEffect(() => {
        if (!isOpen) {
            setErrors({});
        }
    }, [isOpen]);

    // Obter data mínima (hoje)
    const getMinDate = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    };

    // Validar formulário
    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!title.trim()) {
            newErrors.title = 'Título é obrigatório';
        }

        if (target < 0) {
            newErrors.target = 'Meta deve ser um número positivo';
        }

        // ✅ Validar deadline (não pode ser no passado)
        if (deadline) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const selectedDate = new Date(deadline);
            selectedDate.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                newErrors.deadline = 'A data não pode ser no passado';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    //  Converter deadline para Date antes de enviar
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        onSave({
            title,
            description: description || null,
            target: target || 0,
            deadline: deadline || null,
        });

        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-[var(--color-border)]">
                    <h2 className="text-xl font-semibold text-[var(--color-text)]">
                        {goal ? 'Editar Objetivo' : 'Novo Objetivo'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-[var(--color-bg-light)] rounded transition-colors"
                    >
                        <X className="h-5 w-5 text-[var(--color-text-muted)]" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Título */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Título *
                        </label>
                        <Input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Lançar nova linha de produtos"
                            className={errors.title ? 'border-red-500' : ''}
                        />
                        {errors.title && (
                            <p className="text-xs text-red-500 mt-1">{errors.title}</p>
                        )}
                    </div>

                    {/* Descrição */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Descrição
                        </label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Descreva seu objetivo..."
                            rows={3}
                        />
                    </div>

                    {/* Meta (Target) */}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Meta de Tarefas
                        </label>
                        <Input
                            type="number"
                            min="0"
                            value={target}
                            onChange={(e) => setTarget(Number(e.target.value))}
                            placeholder="0 = sem meta"
                            className={errors.target ? 'border-red-500' : ''}
                        />
                        {errors.target && (
                            <p className="text-xs text-red-500 mt-1">{errors.target}</p>
                        )}
                        <p className="text-xs text-[var(--color-text-muted)] mt-1">
                            Deixe 0 para contar automaticamente todas as tarefas
                        </p>
                    </div>


                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                            Prazo
                        </label>
                        <Popover>
                            <PopoverTrigger asChild className="bg-[var(--color-bg-light)] w-full">
                                <Button
                                    variant="outline"
                                    className={`w-full justify-start text-left font-normal ${!deadline && 'text-[var(--color-text-muted)] bg-[var(--color-bg-light)]'
                                        } ${errors.deadline ? 'border-red-500' : ''}`}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {deadline ? (
                                        format(deadline, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                                    ) : (
                                        <span>Selecione uma data</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={deadline}
                                    onSelect={setDeadline}
                                    disabled={(date) => date < getMinDate()}
                                    autoFocus
                                    locale={ptBR}
                                    style={{ background: "var(--color-bg-card)", color: "var(--color-text)" }}
                                />
                            </PopoverContent>
                        </Popover>
                        {errors.deadline && (
                            <p className="text-xs text-red-500 mt-1">{errors.deadline}</p>
                        )}
                        <p className="text-xs text-[var(--color-text-muted)] mt-1">
                            A data deve ser hoje ou no futuro
                        </p>

                        {/* Botão para limpar data */}
                        {deadline && (
                            <button
                                type="button"
                                onClick={() => setDeadline(undefined)}
                                className="text-xs text-[var(--color-primary)] hover:underline mt-1"
                            >
                                Limpar data
                            </button>
                        )}
                    </div>

                    {/* Botões */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 bg-[var(--color-bg-light)] hover:bg-[var(--color-bg-lighter)] cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            className="flex-1 bg-[var(--color-primary)] hover:bg-[var(--color-primary-light)] text-white"
                        >
                            {goal ? 'Salvar' : 'Criar'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}