import { User, ChevronDown, LogOut, Settings } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopHeaderProps {
    userName?: string;
    onLogout: () => void;
}

export function TopHeader({ userName = 'Usuário', onLogout }: TopHeaderProps) {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-[var(--color-border)] 
                     shadow-sm z-40">
            <div className="h-full px-4 md:px-6 flex items-center justify-between max-w-[1400px] mx-auto">
                {/* Logo/Brand */}
                <div className="flex items-center gap-2">
                    <span className="text-2xl">🎯</span>
                    <h1 className="text-xl md:text-2xl font-bold text-[var(--color-primary)]">
                        Foco Total
                    </h1>
                </div>

                {/* User Profile Area */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-2 md:gap-3 hover:bg-[var(--color-bg-light)] 
                             px-2 md:px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-[var(--color-border)] 
                            bg-[var(--color-primary)] flex items-center justify-center">
                                <User className="h-4 w-4 md:h-5 md:w-5 text-white" />
                            </div>
                            <span className="hidden sm:block text-sm text-[var(--color-text)] max-w-[150px] truncate">
                                {userName}
                            </span>
                            <ChevronDown className="hidden sm:block h-4 w-4 text-[var(--color-text-muted)]" />
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        sideOffset={8}
                        className="w-48 bg-white border border-[var(--color-border)] rounded-xl 
                     shadow-[0_4px_12px_rgba(0,0,0,0.1)] p-2 z-50"
                    >
                        <DropdownMenuItem
                            className="cursor-pointer rounded-lg px-4 py-3 hover:bg-[var(--color-bg-light)] 
                       transition-all duration-150 ease-in-out flex items-center gap-2"
                        >
                            <Settings className="h-4 w-4" />
                            Configurações
                        </DropdownMenuItem>

                        <DropdownMenuSeparator className="my-1 bg-[var(--color-border)]" />

                        <DropdownMenuItem
                            onClick={onLogout}
                            className="cursor-pointer rounded-lg px-4 py-3 hover:bg-[var(--color-bg-light)] 
                       transition-all duration-150 ease-in-out flex items-center gap-2 
                       text-[var(--color-danger)]"
                        >
                            <LogOut className="h-4 w-4" />
                            Sair
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}