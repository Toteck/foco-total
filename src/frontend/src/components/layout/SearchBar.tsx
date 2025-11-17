import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "../ui/button";

interface SearchBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    statusFilter: string;
    onStatusChange: (status: string) => void;
    onSearch?: () => void; // Callback para buscar manualmente
    onKeyPress?: (e: React.KeyboardEvent) => void; // Handler para teclas
}

export function SearchBar({
    searchQuery,
    onSearchChange,
    statusFilter,
    onStatusChange,
    onSearch
}: SearchBarProps) {
    return (
        <div className="flex flex-col md:flex-row gap-3 w-full mb-5">
            {/* Search Input */}
            <div className="relative w-full md:w-[60%] lg:w-[65%]">
                <Button onClick={onSearch} variant="ghost" className="absolute h-full px-3.5 cursor-pointer hover:bg-[var(--color-bg-light)] rounded-l-lg">
                    <Search className=" h-5 w-5 text-[var(--color-placeholder)] hover:bg-[var(--color-bg-light)]" />
                </Button>
                <Input
                    type="text"
                    placeholder="Buscar objetivos..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full h-12 md:h-11 pl-11 pr-10 
                   border border-[var(--color-border)] 
                   bg-[var(--color-bg-card)]
                   text-[var(--color-text)]
                   placeholder:text-[var(--color-placeholder)]
                   focus-visible:outline-none 
                   focus-visible:ring-2 
                   focus-visible:ring-[var(--color-primary)]
                   focus-visible:ring-opacity-20
                   focus-visible:border-[var(--color-primary)]
                   hover:border-[var(--color-primary)]
                   rounded-lg 
                   transition-all duration-200 
                   text-sm"
                />
                {searchQuery && (
                    <button
                        onClick={() => onSearchChange("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 
                     hover:bg-[var(--color-bg-light)] 
                     rounded 
                     transition-colors
                     duration-200"
                        aria-label="Limpar busca"
                    >
                        <X className="h-4 w-4 text-[var(--color-text-muted)]" />
                    </button>
                )}
            </div>

            {/* Status Filter */}
            <div className="w-full md:w-[38%] lg:w-[33%]">
                <Select value={statusFilter} onValueChange={onStatusChange}>
                    <SelectTrigger
                        className="h-12 md:h-11 
                     border border-[var(--color-border)]
                     bg-[var(--color-bg-card)]
                     text-[var(--color-text)]
                     focus:ring-2 
                     focus:ring-[var(--color-primary)]
                     focus:ring-opacity-20
                     focus:border-[var(--color-primary)]
                     hover:border-[var(--color-primary)]
                     rounded-lg 
                     transition-all duration-200 
                     text-sm"
                    >
                        <SelectValue placeholder="Todos os status" />
                    </SelectTrigger>
                    <SelectContent
                        className="rounded-lg 
                     shadow-[0_4px_12px_rgba(0,0,0,0.1)] 
                     border border-[var(--color-border)]
                     bg-[var(--color-bg-card)]
                     p-2"
                    >
                        <SelectItem
                            value="all"
                            className="cursor-pointer 
                       rounded-md 
                       hover:bg-[#E8F5F1] 
                       focus:bg-[#E8F5F1] 
                       data-[state=checked]:bg-[#E8F5F1]
                       py-3 px-3
                       text-[var(--color-text)]
                       transition-colors duration-150"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <div className="w-3 h-3 border-2 border-[var(--color-text-muted)] rounded-full" />
                                </div>
                                <span>Todos os status</span>
                            </div>
                        </SelectItem>

                        <SelectItem
                            value="pending"
                            className="cursor-pointer 
                       rounded-md 
                       hover:bg-[#E8F5F1] 
                       focus:bg-[#E8F5F1]
                       data-[state=checked]:bg-[#E8F5F1]
                       py-3 px-3
                       text-[var(--color-text)]
                       transition-colors duration-150"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <div className="w-3 h-3 border-2 border-l-0 border-[var(--color-accent)] rounded-full rotate-[-45deg]" />
                                </div>
                                <span>Pendente</span>
                            </div>
                        </SelectItem>

                        <SelectItem
                            value="completed"
                            className="cursor-pointer 
                       rounded-md 
                       hover:bg-[#E8F5F1] 
                       focus:bg-[#E8F5F1]
                       data-[state=checked]:bg-[#E8F5F1]
                       py-3 px-3
                       text-[var(--color-text)]
                       transition-colors duration-150"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-5 h-5 flex items-center justify-center">
                                    <div className="w-3 h-3 bg-[var(--color-success)] rounded-full flex items-center justify-center">
                                        <svg
                                            className="w-2 h-2 text-white"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            strokeWidth={4}
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                </div>
                                <span>Concluído</span>
                            </div>
                        </SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}