"use client";

import React, { createContext, useContext, useState } from "react";
import {
  Menu,
  User,
  Sun,
  Moon,
  Home,
  LayoutDashboard,
  Settings,
  LogOut,
  X,
  CheckSquare,
  Mail,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

// Contexto para o tema
const ThemeContext = createContext({
  darkMode: false,
  toggleDarkMode: () => {},
});

export const useTheme = () => useContext(ThemeContext);

// Este componente deve estar em components/ThemeProvider.tsx
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const toggleDarkMode = () => setDarkMode(!darkMode);
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Dados do usuário (você pode substituir por dados reais)
  const userProfile = {
    name: "João Silva",
    email: "joao.silva@email.com",
    phone: "+55 (85) 99999-9999",
    role: "Administrador",
  };

  const menuItems = [
    { icon: Home, label: "Home", href: "/home" },
    { icon: CheckSquare, label: "Tarefas", href: "/tasks" },
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Settings, label: "Configurações", href: "/settings" },
  ];

  const handleLogoutClick = () => {
    setShowLogoutDialog(true);
    setSidebarOpen(false); // Fecha sidebar se aberta
  };

  const confirmLogout = () => {
    // Remove dados do localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // Redireciona para login
    window.location.href = "/login";
  };

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      <div className={darkMode ? "dark" : ""}>
        <div className="min-h-screen bg-gradient-to-br from-teal-50 to-white dark:from-gray-900 dark:to-gray-800">
          {/* Overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 transition-opacity"
              onClick={toggleSidebar}
            />
          )}

          {/* Sidebar */}
          <aside
            className={`fixed top-0 left-0 h-full w-72 bg-teal-900 dark:bg-gray-950 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex flex-col h-full">
              {/* Header da Sidebar */}
              <div className="flex items-center justify-between p-6 border-b border-teal-800 dark:border-gray-800">
                <h2 className="text-xl font-bold">Menu</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleSidebar}
                  className="hover:bg-teal-800 dark:hover:bg-gray-800"
                >
                  <X size={24} />
                </Button>
              </div>

              {/* Menu Items */}
              <nav className="flex-1 p-4">
                <ul className="space-y-2">
                  {menuItems.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-teal-800 dark:hover:bg-gray-800 transition-colors"
                        onClick={toggleSidebar}
                      >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Footer da Sidebar */}
              <div className="p-4 border-t border-teal-800 dark:border-gray-800">
                <button
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-900/20 transition-colors text-red-400 w-full"
                  onClick={handleLogoutClick}
                >
                  <LogOut size={20} />
                  <span className="font-medium">Sair</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Header - Aparece em todas as páginas */}
          <header className="bg-teal-900 dark:bg-gray-950 text-white px-6 py-4 flex items-center justify-between shadow-lg border-b-2 border-teal-800 dark:border-gray-800">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className="hover:bg-teal-800 dark:hover:bg-gray-800"
              >
                <Menu size={24} />
              </Button>
              <h1 className="text-white dark:text-white">FocoTotal</h1>
            </div>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                className="hover:bg-teal-800 dark:hover:bg-gray-800"
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </Button>

              {/* Dropdown de Perfil */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="icon"
                    className="w-10 h-10 bg-teal-700 hover:bg-teal-600 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full"
                  >
                    <User className="text-white" size={20} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-64 bg-white dark:bg-gray-800 border-teal-200 dark:border-gray-700"
                >
                  {/* Header do Perfil */}
                  <div className="flex items-center gap-3 p-3 border-b border-teal-200 dark:border-gray-700">
                    <Avatar className="h-12 w-12 bg-teal-600 dark:bg-teal-700">
                      <AvatarFallback className="text-white font-bold">
                        {userProfile.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-teal-900 dark:text-teal-400 truncate">
                        {userProfile.name}
                      </p>
                      <p className="text-xs text-teal-700 dark:text-teal-500 truncate">
                        {userProfile.role}
                      </p>
                    </div>
                  </div>

                  <DropdownMenuLabel className="text-xs text-teal-700 dark:text-teal-500">
                    Informações
                  </DropdownMenuLabel>

                  <DropdownMenuItem className="cursor-default focus:bg-transparent">
                    <Mail className="mr-2 h-4 w-4 text-teal-600 dark:text-teal-500" />
                    <div className="flex flex-col">
                      <span className="text-xs text-teal-700 dark:text-teal-500">
                        Email
                      </span>
                      <span className="text-sm font-medium text-teal-900 dark:text-teal-400 truncate">
                        {userProfile.email}
                      </span>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuItem className="cursor-default focus:bg-transparent">
                    <Phone className="mr-2 h-4 w-4 text-teal-600 dark:text-teal-500" />
                    <div className="flex flex-col">
                      <span className="text-xs text-teal-700 dark:text-teal-500">
                        Telefone
                      </span>
                      <span className="text-sm font-medium text-teal-900 dark:text-teal-400">
                        {userProfile.phone}
                      </span>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-teal-200 dark:bg-gray-700" />

                  <DropdownMenuItem
                    onClick={handleLogoutClick}
                    className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span className="font-medium">Sair da Conta</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Dialog de Confirmação de Logout */}
          <AlertDialog
            open={showLogoutDialog}
            onOpenChange={setShowLogoutDialog}
          >
            <AlertDialogContent className="bg-white dark:bg-gray-800">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-teal-900 dark:text-teal-400">
                  Confirmar Saída
                </AlertDialogTitle>
                <AlertDialogDescription className="text-gray-600 dark:text-gray-400">
                  Tem certeza que deseja sair da sua conta? Você precisará fazer
                  login novamente para acessar o sistema.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600">
                  Cancelar
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmLogout}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Sair
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Conteúdo das páginas */}
          <main className="h-[calc(100vh-73px)]">{children}</main>
        </div>
      </div>
    </ThemeContext.Provider>
  );
}
