import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { TaskWithRelations } from '@/types';

interface TaskModalProps {
    isOpen: boolean;
    onClose: () => void;
    task?: TaskWithRelations | null;
    onSave: (task: Partial<TaskWithRelations>) => void;
}

export function TaskModal({ isOpen, onClose, task, onSave }: TaskModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [allDay, setAllDay] = useState(true);

    // Resetar campos quando abrir o modal
    useEffect(() => {
        if (isOpen) {
            setTitle(task?.title || '');
            setDescription(task?.description || '');

            if (task?.dueDate) {
                const dueDate = new Date(task.dueDate);
                setDate(dueDate.toISOString().split('T')[0]);
                setTime(dueDate.toTimeString().slice(0, 5));
                setAllDay(false);
            } else {
                setDate('');
                setTime('');
                setAllDay(true);
            }
        }
    }, [isOpen, task]);

    const handleSave = () => {
        if (!title.trim()) return;

        const dueDate = date ? new Date(date + (time && !allDay ? `T${time}` : '')) : undefined;

        onSave({
            id: task?.id || Date.now().toString(),
            title: title.trim(),
            description: description.trim() || undefined,
            dueDate,
            status: task?.status || 'PENDING',
        } as Partial<TaskWithRelations>);

        handleClose();
    };

    const handleClose = () => {
        setTitle('');
        setDescription('');
        setDate('');
        setTime('');
        setAllDay(true);
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[520px] bg-(--color-bg-card) p-0 gap-0 rounded-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="p-4 md:p-6 pb-4">
                    <DialogTitle className="text-[var(--color-primary)]">
                        {task ? 'Editar Tarefa' : 'Nova Tarefa'}
                    </DialogTitle>
                </DialogHeader>

                <div className="px-4 md:px-6 pb-4 md:pb-6 flex flex-col gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Título</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Nome da tarefa"
                            className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                       focus:ring-[var(--color-primary-light)] rounded-lg"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição (opcional)</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Adicione detalhes sobre esta tarefa..."
                            rows={3}
                            className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                       focus:ring-[var(--color-primary-light)] rounded-lg resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">Data de vencimento</Label>
                            <div className="relative">
                                <Input
                                    id="date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                           focus:ring-[var(--color-primary-light)] rounded-lg pl-10"
                                />
                                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="time">Horário</Label>
                            <div className="relative">
                                <Input
                                    id="time"
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    disabled={allDay}
                                    className="border-[var(--color-border)] focus:border-[var(--color-primary-light)] 
                           focus:ring-[var(--color-primary-light)] rounded-lg pl-10"
                                />
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)] pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="allday"
                            checked={allDay}
                            onCheckedChange={(checked) => setAllDay(checked as boolean)}
                            className=''
                        />
                        <Label
                            htmlFor="allday"
                            className="cursor-pointer text-sm text-[var(--color-text-muted)]"
                        >
                            Dia inteiro
                        </Label>
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-2">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            className="bg-[var(--color-bg-light)] border-[var(--color-border)] hover:bg-[var(--color-bg-light)] rounded-lg cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={!title.trim()}
                            className="bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-light)] 
                       transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow-md rounded-lg cursor-pointer"
                        >
                            Salvar
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}