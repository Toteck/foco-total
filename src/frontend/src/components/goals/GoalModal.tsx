import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import type { GoalWithRelations } from '@/types';

interface GoalModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (goalData: Partial<GoalWithRelations>) => void;
    goal?: GoalWithRelations | null;
}

export function GoalModal({ isOpen, onClose, onSave, goal }: GoalModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [target, setTarget] = useState('');
    const [deadline, setDeadline] = useState('');

    // Resetar campos quando abrir o modal
    useEffect(() => {
        if (isOpen) {
            setTitle(goal?.title || '');
            setDescription(goal?.description || '');
            setTarget(goal?.target?.toString() || '');
            setDeadline(
                goal?.deadline
                    ? new Date(goal.deadline).toISOString().split('T')[0]
                    : ''
            );
        }
    }, [isOpen, goal]);

    const handleSave = () => {
        if (!title.trim()) return;

        onSave({
            id: goal?.id || Date.now().toString(),
            title: title.trim(),
            description: description.trim() || undefined,
            target: target ? parseInt(target) : undefined,
            deadline: deadline ? new Date(deadline) : undefined,
            current: goal?.current || 0,
            completed: goal?.completed || false,
            tasks: goal?.tasks || [],
        } as Partial<GoalWithRelations>);

        handleClose();
    };

    const handleClose = () => {
        setTitle('');
        setDescription('');
        setTarget('');
        setDeadline('');
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[520px] bg-(--color-bg-card) p-0 gap-0 rounded-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="p-4 md:p-6 pb-4">
                    <DialogTitle className="text-[var(--color-primary)]">
                        {goal ? 'Editar Objetivo' : 'Adicionar Objetivo'}
                    </DialogTitle>
                </DialogHeader>

                <div className="px-4 md:px-6 pb-4 md:pb-6 flex flex-col gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="goalTitle">Título</Label>
                        <Input
                            id="goalTitle"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: Lançar novo produto, Concluir projeto"
                            className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                       focus:ring-[var(--color-primary-light)] rounded-lg"
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSave();
                                }
                            }}
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="goalDescription">Descrição (opcional)</Label>
                        <Textarea
                            id="goalDescription"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Descreva os detalhes deste objetivo..."
                            rows={3}

                            className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] focus:ring-[var(--color-primary-light)] rounded-lg resize-none w-full break-all whitespace-normal"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="goalTarget">Meta numérica (opcional)</Label>
                            <Input
                                id="goalTarget"
                                type="number"
                                min="1"
                                value={target}
                                onChange={(e) => setTarget(e.target.value)}
                                placeholder="Ex: 10 tarefas"
                                className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                         focus:ring-[var(--color-primary-light)] rounded-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="goalDeadline">Prazo (opcional)</Label>
                            <Input
                                id="goalDeadline"
                                type="date"
                                value={deadline}
                                onChange={(e) => setDeadline(e.target.value)}
                                className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                         focus:ring-[var(--color-primary-light)] rounded-lg"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-2">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            className="bg-(var[--color-bg-light]) border-[var(--color-border)] hover:bg-[var(--color-bg-light)] rounded-lg"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!title.trim()}
                            className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] 
                       transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow-md rounded-lg"
                        >
                            {goal ? 'Salvar' : 'Criar Objetivo'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}