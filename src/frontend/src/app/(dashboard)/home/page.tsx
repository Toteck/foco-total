'use client';

import { useState } from 'react';
import { Plus, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

export default function HomePage() {
  const [columns, setColumns] = useState<Column[]>([
    {
      id: '1',
      title: 'A Fazer',
      tasks: [
        { id: '1-1', title: 'Revisar documentação do projeto', completed: false },
        { id: '1-2', title: 'Preparar apresentação', completed: false },
        { id: '1-3', title: 'Enviar relatório mensal', completed: false },
      ],
    },
    {
      id: '2',
      title: 'Em Progresso',
      tasks: [
        { id: '2-1', title: 'Desenvolver nova funcionalidade', completed: false },
        { id: '2-2', title: 'Corrigir bugs reportados', completed: false },
        { id: '2-3', title: 'Atualizar dependências', completed: false },
      ],
    },
  ]);

  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [showNewColumnInput, setShowNewColumnInput] = useState(false);
  const [newTaskInputs, setNewTaskInputs] = useState<{ [key: string]: string }>({});
  const [showNewTaskInput, setShowNewTaskInput] = useState<{ [key: string]: boolean }>({});

  const addColumn = () => {
    if (newColumnTitle.trim()) {
      const newColumn: Column = {
        id: Date.now().toString(),
        title: newColumnTitle,
        tasks: [],
      };
      setColumns([...columns, newColumn]);
      setNewColumnTitle('');
      setShowNewColumnInput(false);
    }
  };

  const addTask = (columnId: string) => {
    const taskTitle = newTaskInputs[columnId];
    if (taskTitle && taskTitle.trim()) {
      setColumns(columns.map(col => {
        if (col.id === columnId) {
          return {
            ...col,
            tasks: [...col.tasks, {
              id: `${columnId}-${Date.now()}`,
              title: taskTitle,
              completed: false,
            }],
          };
        }
        return col;
      }));
      setNewTaskInputs({ ...newTaskInputs, [columnId]: '' });
      setShowNewTaskInput({ ...showNewTaskInput, [columnId]: false });
    }
  };

  const toggleTask = (columnId: string, taskId: string) => {
    setColumns(columns.map(col => {
      if (col.id === columnId) {
        return {
          ...col,
          tasks: col.tasks.map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
          ),
        };
      }
      return col;
    }));
  };

  const deleteTask = (columnId: string, taskId: string) => {
    setColumns(columns.map(col => {
      if (col.id === columnId) {
        return {
          ...col,
          tasks: col.tasks.filter(task => task.id !== taskId),
        };
      }
      return col;
    }));
  };

  const deleteColumn = (columnId: string) => {
    setColumns(columns.filter(col => col.id !== columnId));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="p-6">
        {/* Sidebar e conteúdo principal */}
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-56 space-y-3">
            {/* Botão adicionar coluna */}
            {!showNewColumnInput ? (
              <Button
                onClick={() => setShowNewColumnInput(true)}
                variant="outline"
                className="w-full justify-start gap-2 bg-white hover:bg-gray-50 border-gray-200"
              >
                <Plus className="h-4 w-4" />
                Nova Coluna
              </Button>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="Nome da coluna"
                  onKeyPress={(e) => e.key === 'Enter' && addColumn()}
                  className="h-9"
                  autoFocus
                />
                <Button onClick={addColumn} size="sm" className="bg-teal-900 hover:bg-teal-800">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Lista de filtros/categorias */}
            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-200">
                Todas as tarefas
              </Button>
              <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-200">
                Concluídas
              </Button>
              <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-200">
                Pendentes
              </Button>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Projetos</h3>
              <div className="space-y-2">
                <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-200 text-sm">
                  Projeto Alpha
                </Button>
                <Button variant="ghost" className="w-full justify-start text-gray-700 hover:bg-gray-200 text-sm">
                  Projeto Beta
                </Button>
              </div>
            </div>
          </div>

          {/* Área de colunas */}
          <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
            {columns.map((column) => (
              <div key={column.id} className="flex-shrink-0 w-80">
                <Card className="bg-white shadow-sm border-gray-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold text-teal-900">
                        {column.title}
                      </CardTitle>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => deleteColumn(column.id)} className="text-red-600">
                            Excluir coluna
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Botão adicionar tarefa */}
                    {!showNewTaskInput[column.id] ? (
                      <Button
                        onClick={() => setShowNewTaskInput({ ...showNewTaskInput, [column.id]: true })}
                        variant="outline"
                        size="sm"
                        className="w-full justify-start gap-2 border-dashed border-gray-300 text-gray-600 hover:bg-gray-50"
                      >
                        <Plus className="h-4 w-4" />
                        Adicionar tarefa
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          value={newTaskInputs[column.id] || ''}
                          onChange={(e) => setNewTaskInputs({ ...newTaskInputs, [column.id]: e.target.value })}
                          placeholder="Título da tarefa"
                          onKeyPress={(e) => e.key === 'Enter' && addTask(column.id)}
                          className="h-9 text-sm"
                          autoFocus
                        />
                        <Button 
                          onClick={() => addTask(column.id)} 
                          size="sm" 
                          className="bg-teal-700 hover:bg-teal-800 flex-shrink-0"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}

                    {/* Lista de tarefas */}
                    <div className="space-y-2">
                      {column.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 p-3 bg-gray-800 text-white rounded-lg group hover:bg-gray-700 transition-colors"
                        >
                          <Checkbox
                            checked={task.completed}
                            onCheckedChange={() => toggleTask(column.id, task.id)}
                            className="border-white data-[state=checked]:bg-teal-600 data-[state=checked]:border-teal-600"
                          />
                          <span className={`flex-1 text-sm ${task.completed ? 'line-through opacity-70' : ''}`}>
                            {task.title}
                          </span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-600"
                              >
                                <MoreVertical className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => deleteTask(column.id, task.id)} className="bg-rose-50 text-red-600 ">
                                Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}