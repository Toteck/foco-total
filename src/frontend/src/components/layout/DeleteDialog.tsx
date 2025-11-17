import { AlertTriangle } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface DeleteDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemType: 'tarefa' | 'objetivo';
}

export function DeleteDialog({ isOpen, onClose, onConfirm, itemType }: DeleteDialogProps) {
    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[440px] bg-[var(--color-bg-card)] p-6 md:p-8 gap-0 rounded-xl">
                <div className="flex flex-col items-center text-center">
                    {/* Warning Icon */}
                    <div className="w-12 h-12 rounded-full bg-[#FFF3F3] flex items-center justify-center mb-4">
                        <AlertTriangle className="h-6 w-6 text-[var(--color-danger)]" />
                    </div>

                    {/* Title */}
                    <h2 className="text-lg md:text-xl font-semibold text-[var(--color-text)] mb-3">
                        Excluir {itemType}?
                    </h2>

                    {/* Message */}
                    <p className="text-sm text-[var(--color-text-muted)] mb-6">
                        Esta ação não pode ser desfeita. Tem certeza?
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-3 w-full">
                        <Button
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 bg-[var(--color-bg-light)] border-[var(--color-border)] 
                       hover:bg-[var(--color-border)] rounded-lg"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleConfirm}
                            className="flex-1 bg-[var(--color-danger)] text-white 
                       hover:bg-[#A02B20] transition-all duration-200 active:scale-[0.98] rounded-lg"
                        >
                            Excluir
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}