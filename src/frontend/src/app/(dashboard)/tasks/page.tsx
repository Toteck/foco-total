'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Star,
  Edit, // Importado
  Trash, // Importado
  MoreVertical, // Importado
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu, // Importado
  DropdownMenuContent, // Importado
  DropdownMenuItem, // Importado
  DropdownMenuTrigger, // Importado
  DropdownMenuSeparator, // Importado
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/ThemeProvider'; // Importa o hook do tema

// Estado inicial padrão para o formulário de tarefa
const defaultTaskState = {
  title: '',
  date: '',
  time: '',
  allDay: false,
  repeat: 'Não se repete',
  description: '',
  list: 'Vendas',
  important: false,
};

export default function TaskCreator() {
  const { darkMode } = useTheme(); // Usa o tema do contexto
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeView, setActiveView] = useState('Minhas Tarefas');

  // Estado para controlar o formulário (tanto para nova tarefa quanto para edição)
  const [taskForm, setTaskForm] = useState(defaultTaskState);
  
  // Estado para rastrear o ID da tarefa que está sendo editada (null se for uma nova tarefa)
  const [editingTaskId, setEditingTaskId] = useState(null);

  // Função para lidar com o envio do formulário (Criar ou Editar)
  const handleSubmitTask = () => {
    // Validação básica
    if (taskForm.title && taskForm.date && taskForm.time) {
      if (editingTaskId) {
        // Lógica de EDIÇÃO
        setTasks(
          tasks.map((task) =>
            task.id === editingTaskId ? { ...taskForm, id: editingTaskId } : task
          )
        );
      } else {
        // Lógica de CRIAÇÃO (como a anterior)
        setTasks([...tasks, { ...taskForm, id: Date.now() }]);
      }
      
      // Resetar e fechar o modal
      setShowModal(false);
      setTaskForm(defaultTaskState);
      setEditingTaskId(null);
    }
  };

  // Função para ABRIR o modal para CRIAR uma nova tarefa
  const handleOpenNewTaskModal = () => {
    setTaskForm(defaultTaskState);
    setEditingTaskId(null);
    setShowModal(true);
  };

  // Função para ABRIR o modal para EDITAR uma tarefa existente
  const handleOpenEditModal = (taskToEdit) => {
    setTaskForm(taskToEdit);
    setEditingTaskId(taskToEdit.id);
    setShowModal(true);
  };

  // Função para EXCLUIR uma tarefa
  const handleDeleteTask = (taskIdToDelete) => {
    setTasks(tasks.filter((task) => task.id !== taskIdToDelete));
  };
  
  // Função para lidar com o fechamento do modal (seja por 'Cancelar' ou 'X')
  const handleModalOpenChange = (isOpen) => {
    setShowModal(isOpen);
    if (!isOpen) {
      // Garante que o estado de edição seja limpo se o modal for fechado
      setTaskForm(defaultTaskState);
      setEditingTaskId(null);
    }
  };

  const toggleImportant = (taskId) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, important: !task.important } : task
      )
    );
  };

  const sidebarItems = [
    { name: 'Minhas Tarefas', active: activeView === 'Minhas Tarefas' },
    { name: 'Importante', active: activeView === 'Importante' },
    { name: 'Planejado', active: activeView === 'Planejado' },
  ];

  const lists = [
    { name: 'Vendas' },
    { name: 'Marketing' },
    { name: 'Desenvolvimento' },
    { name: 'Suporte' },
  ];

  const getFilteredTasks = () => {
    if (activeView === 'Minhas Tarefas') {
      return tasks;
    } else if (activeView === 'Importante') {
      return tasks.filter((task) => task.important);
    } else if (lists.some((list) => list.name === activeView)) {
      return tasks.filter((task) => task.list === activeView);
    }
    return tasks;
  };

  const filteredTasks = getFilteredTasks();

  const groupedTasks = lists.reduce((acc, list) => {
    acc[list.name] = tasks.filter((task) => task.list === list.name);
    return acc;
  }, {});

  const importantCount = tasks.filter((task) => task.important).length;

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <aside className="w-64 bg-teal-50 dark:bg-gray-900 p-4 border-r border-teal-100 dark:border-gray-800">
        <Button
          onClick={handleOpenNewTaskModal} // Atualizado
          className="w-full bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600 text-white shadow-md mb-4"
        >
          <Plus size={20} className="mr-2" />
          Nova Tarefa
        </Button>

        <div className="space-y-2 mb-6">
          {sidebarItems.map((item) => (
            <Button
              key={item.name}
              variant={item.active ? 'default' : 'outline'}
              onClick={() => setActiveView(item.name)}
              className={`w-full justify-start ${
                item.active
                  ? 'bg-teal-600 hover:bg-teal-700 text-white dark:bg-teal-700'
                  : 'bg-white hover:bg-teal-100 text-teal-900 border-teal-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-100 dark:border-gray-700'
              }`}
            >
              <span className="flex-1 text-left">{item.name}</span>
              {item.name === 'Importante' && importantCount > 0 && (
                <Badge
                  variant="secondary"
                  className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100 text-xs"
                >
                  {importantCount}
                </Badge>
              )}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          <Label className="text-teal-700 dark:text-teal-400 font-semibold text-xs uppercase">
            Listas
          </Label>
          {lists.map((list) => (
            <Button
              key={list.name}
              variant="outline"
              onClick={() => setActiveView(list.name)}
              className={`w-full justify-start ${
                activeView === list.name
                  ? 'bg-teal-600 hover:bg-teal-700 text-white border-teal-600 dark:bg-teal-700'
                  : 'bg-white hover:bg-teal-100 text-teal-900 border-teal-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-100 dark:border-gray-700'
              }`}
            >
              <span className="flex-1 text-left">{list.name}</span>
              <Badge
                variant="secondary"
                className="bg-teal-100 text-teal-800 dark:bg-gray-700 dark:text-gray-300 text-xs"
              >
                {groupedTasks[list.name]?.length || 0}
              </Badge>
            </Button>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto dark:bg-gray-900">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-teal-900 dark:text-teal-400">
            {activeView}
          </h1>
          {filteredTasks.length > 0 && (
            <Badge className="bg-teal-600 dark:bg-teal-700 text-white text-sm px-4 py-2">
              {filteredTasks.length}{' '}
              {filteredTasks.length === 1 ? 'tarefa' : 'tarefas'}
            </Badge>
          )}
        </div>

        {filteredTasks.length === 0 ? (
          <div className="text-center text-teal-700 dark:text-teal-400 mt-20">
            <p className="text-lg font-medium">
              {activeView === 'Minhas Tarefas'
                ? 'Nenhuma tarefa criada ainda.'
                : `Nenhuma tarefa em ${activeView}.`}
            </p>
            <p className="mt-2 text-teal-600 dark:text-teal-500">
              Clique em "Nova Tarefa" para começar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredTasks.map((task) => (
              <Card
                key={task.id}
                className="border-teal-200 dark:border-gray-700 dark:bg-gray-800 hover:shadow-lg hover:border-teal-300 dark:hover:border-teal-600 transition-all"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-teal-900 dark:text-teal-400 flex-1">
                      {task.title}
                    </CardTitle>
                    <div className='flex items-center'>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleImportant(task.id)}
                        className={`h-8 w-8 hover:bg-transparent ${
                          task.important
                            ? 'text-amber-500'
                            : 'text-gray-400 hover:text-amber-500'
                        }`}
                      >
                        <Star
                          size={20}
                          fill={task.important ? 'currentColor' : 'none'}
                          className="transition-colors"
                        />
                      </Button>
                      
                      {/* --- INÍCIO DAS NOVAS OPÇÕES (EDITAR/EXCLUIR) --- */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                          >
                            <MoreVertical size={20} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className='bg-teal-50 dark:bg-gray-700 p-1'>
                          <DropdownMenuItem 
                            onClick={() => handleOpenEditModal(task)}
                            className="cursor-pointer"
                          >
                            <Edit size={16} className="mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeleteTask(task.id)}
                            className="text-red-600 dark:text-red-500 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900 dark:focus:text-red-400 cursor-pointer"
                          >
                            <Trash size={16} className="mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      {/* --- FIM DAS NOVAS OPÇÕES --- */}
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-4 mt-2 flex-wrap">
                    <span className="flex items-center gap-1 text-teal-700 dark:text-teal-500">
                      <Calendar size={14} />
                      {new Date(task.date).toLocaleDateString('pt-BR')}
                    </span>
                    <span className="flex items-center gap-1 text-teal-700 dark:text-teal-500">
                      <Clock size={14} />
                      {task.time}
                    </span>
                    <Badge className="bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 hover:bg-teal-200">
                      {task.list}
                    </Badge>
                    {task.repeat !== 'Não se repete' && (
                      <Badge
                        variant="outline"
                        className="border-teal-300 text-teal-700 dark:border-teal-700 dark:text-teal-400"
                      >
                        {task.repeat}
                      </Badge>
                    )}
                  </CardDescription>
                </CardHeader>
                {task.description && (
                  <CardContent>
                    <p className="text-sm text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-gray-700 p-3 rounded-md">
                      {task.description}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Modal (Agora serve para Criar e Editar) */}
      <Dialog open={showModal} onOpenChange={handleModalOpenChange}> 
        <DialogContent className="max-w-2xl bg-white dark:bg-gray-800 border-2 border-teal-200 dark:border-gray-700">
          <DialogHeader>
            {/* Título dinâmico */}
            <DialogTitle className="text-2xl text-teal-900 dark:text-teal-400">
              {editingTaskId ? 'Editar Tarefa' : 'Adicionar Nova Tarefa'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label
                htmlFor="title"
                className="text-teal-900 dark:text-teal-400 font-semibold"
              >
                Título da Tarefa
              </Label>
              <Input
                id="title"
                value={taskForm.title} // Vinculado ao taskForm
                onChange={(e) =>
                  setTaskForm({ ...taskForm, title: e.target.value })
                }
                placeholder="Adicionar Título"
                className="border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500"
              />
            </div>

            <div>
              <Label className="text-teal-900 dark:text-teal-400 font-semibold mb-2 block">
                Data e horário de encerramento da tarefa
              </Label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Calendar
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-600 dark:text-teal-400 pointer-events-none"
                    size={18}
                  />
                  <Input
                    type="date"
                    value={taskForm.date} // Vinculado ao taskForm
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, date: e.target.value })
                    }
                    className="pl-10 border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
                <div className="relative flex-1">
                  <Clock
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-600 dark:text-teal-400 pointer-events-none"
                    size={18}
                  />
                  <Input
                    type="time"
                    value={taskForm.time} // Vinculado ao taskForm
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, time: e.target.value })
                    }
                    className="pl-10 border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <Checkbox
                  id="allDay"
                  checked={taskForm.allDay} // Vinculado ao taskForm
                  onCheckedChange={(checked) =>
                    setTaskForm({ ...taskForm, allDay: checked })
                  }
                  className="border-teal-300 dark:border-gray-600 data-[state=checked]:bg-teal-600"
                />
                <Label
                  htmlFor="allDay"
                  className="text-teal-900 dark:text-teal-400 font-medium cursor-pointer"
                >
                  Dia inteiro
                </Label>
              </div>
            </div>

            <div>
              <Label
                htmlFor="repeat"
                className="text-teal-900 dark:text-teal-400 font-semibold"
              >
                Se repete?
              </Label>
              <Select
                value={taskForm.repeat} // Vinculado ao taskForm
                onValueChange={(value) =>
                  setTaskForm({ ...taskForm, repeat: value })
                }
              >
                <SelectTrigger className="border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='bg-teal-50 border-teal-400'>
                  <SelectItem value="Não se repete">Não se repete</SelectItem>
                  <SelectItem value="Diariamente">Diariamente</SelectItem>
                  <SelectItem value="Semanalmente">Semanalmente</SelectItem>
                  <SelectItem value="Mensalmente">Mensalmente</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label
                htmlFor="description"
                className="text-teal-900 dark:text-teal-400 font-semibold"
              >
                Descrição da tarefa
              </Label>
              <Textarea
                id="description"
                value={taskForm.description} // Vinculado ao taskForm
                onChange={(e) =>
                  setTaskForm({ ...taskForm, description: e.target.value })
                }
                placeholder="Adicionar uma descrição"
                rows={4}
                className="border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500 resize-none"
              />
            </div>

            <div>
              <Label
                htmlFor="list"
                className="text-teal-900 dark:text-teal-400 font-semibold"
              >
                Selecione a lista
              </Label>
              <Select
                value={taskForm.list} // Vinculado ao taskForm
                onValueChange={(value) =>
                  setTaskForm({ ...taskForm, list: value })
                }
              >
                <SelectTrigger className="border-teal-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:border-teal-500 focus:ring-teal-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className='bg-teal-50 border-teal-400'>
                  <SelectItem value="Vendas">Vendas</SelectItem>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Desenvolvimento">Desenvolvimento</SelectItem>
                  <SelectItem value="Suporte">Suporte</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowModal(false)} // Apenas fecha, o onOpenChange cuida do reset
              className="bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100 dark:border-gray-600"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmitTask} // Função de submit atualizada
              className="bg-teal-600 hover:bg-teal-700 text-white shadow-md"
            >
              {/* Texto do botão dinâmico */}
              {editingTaskId ? 'Salvar Alterações' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}