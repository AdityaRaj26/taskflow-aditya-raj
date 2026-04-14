import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProject } from '@/hooks/useProjects';
import { useTasks, useUpdateTask, useDeleteTask } from '@/hooks/useTasks';
import { useUsers } from '@/hooks/useUsers';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { KanbanColumnSkeleton } from '@/components/Skeletons';
import { cn, getStatusConfig } from '@/lib/utils';
import type { Task, TaskStatus, FilterState } from '@/types';
import {
  ArrowLeft,
  Plus,
  Filter,
  AlertTriangle,
  Inbox,
  X,
} from 'lucide-react';

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export default function ProjectDetailPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { data: project, isLoading: projectLoading } = useProject(projectId!);
  const { data: tasks, isLoading: tasksLoading } = useTasks(projectId!);
  const { data: users = [] } = useUsers();
  const updateTask = useUpdateTask(projectId!);
  const deleteTask = useDeleteTask(projectId!);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState<FilterState>({ status: 'all', assignee_id: 'all' });
  const [showFilters, setShowFilters] = useState(false);

  const isLoading = projectLoading || tasksLoading;

  // ─── Filter tasks ──────────────────────────────────────────────────────────
  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks.filter((task) => {
      if (filters.status !== 'all' && task.status !== filters.status) return false;
      if (filters.assignee_id !== 'all' && task.assignee_id !== filters.assignee_id) return false;
      return true;
    });
  }, [tasks, filters]);

  // ─── Group tasks by status ────────────────────────────────────────────────
  const columns = useMemo(() => {
    return COLUMNS.map((col) => ({
      ...col,
      tasks: filteredTasks
        .filter((t) => t.status === col.id)
        .sort((a, b) => a.position - b.position),
    }));
  }, [filteredTasks]);

  const hasActiveFilters = filters.status !== 'all' || filters.assignee_id !== 'all';

  const [draggingOverStatus, setDraggingOverStatus] = useState<TaskStatus | null>(null);
  const [draggingOverTaskId, setDraggingOverTaskId] = useState<string | null>(null);
  const [dropSide, setDropSide] = useState<'top' | 'bottom' | null>(null);

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    updateTask.mutate({ taskId, data: { status: newStatus } });
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleDelete = (taskId: string) => {
    deleteTask.mutate(taskId);
  };

  const handleCloseModal = () => {
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const clearFilters = () => {
    setFilters({ status: 'all', assignee_id: 'all' });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => {
    e.preventDefault();
    setDraggingOverStatus(status);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX >= rect.right ||
      e.clientY < rect.top ||
      e.clientY >= rect.bottom
    ) {
      setDraggingOverStatus(null);
      setDraggingOverTaskId(null);
      setDropSide(null);
    }
  };

  const handleDragOverTask = (e: React.DragEvent, taskId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const isTopHalf = relativeY < rect.height / 2;
    
    setDraggingOverTaskId(taskId);
    setDropSide(isTopHalf ? 'top' : 'bottom');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: TaskStatus, targetTaskId?: string) => {
    e.preventDefault();
    setDraggingOverStatus(null);
    setDraggingOverTaskId(null);
    setDropSide(null);
    
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const taskId = data.taskId;
      
      if (!taskId) return;

      // Find all tasks in the target column
      const columnTasks = (tasks || [])
        .filter((t) => t.status === targetStatus)
        .sort((a, b) => a.position - b.position);

      let newPosition: number;

      if (targetTaskId) {
        // Dropped on a specific task
        const targetIdx = columnTasks.findIndex((t) => t.id === targetTaskId);
        const targetTask = columnTasks[targetIdx];
        
        if (dropSide === 'top') {
          const prevTask = columnTasks[targetIdx - 1];
          newPosition = prevTask ? (prevTask.position + targetTask.position) / 2 : targetTask.position - 1000;
        } else {
          const nextTask = columnTasks[targetIdx + 1];
          newPosition = nextTask ? (targetTask.position + nextTask.position) / 2 : targetTask.position + 1000;
        }
      } else {
        // Dropped on the column (empty space or end)
        const lastTask = columnTasks[columnTasks.length - 1];
        newPosition = lastTask ? lastTask.position + 1000 : 1000;
      }

      // Update the task (only if status or position changed)
      updateTask.mutate({ 
        taskId, 
        data: { 
          status: targetStatus,
          position: newPosition 
        } 
      });
    } catch (err) {
      console.error('Drop failed:', err);
    }
  };

  const selectClass =
    'appearance-none rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-white outline-none transition-colors focus:border-violet-500/50 [&>option]:bg-slate-900 [&>option]:text-white';

  return (
    <div>
      {/* Back + Title */}
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="mb-3 inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        {isLoading ? (
          <div className="space-y-2">
            <div className="h-8 w-64 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-4 w-96 animate-pulse rounded-lg bg-white/[0.06]" />
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{project?.name}</h1>
            <p className="mt-1 text-sm text-slate-400">{project?.description}</p>
          </>
        )}
      </div>

      {/* Toolbar: Filters + Create */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            id="toggle-filters"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              'flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-all',
              hasActiveFilters
                ? 'border-violet-500/30 bg-violet-500/10 text-violet-400'
                : 'border-white/[0.06] bg-white/[0.03] text-slate-400 hover:text-white'
            )}
          >
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 text-[10px] font-bold text-white">
                {(filters.status !== 'all' ? 1 : 0) + (filters.assignee_id !== 'all' ? 1 : 0)}
              </span>
            )}
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <button
          id="add-task-button"
          onClick={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
          className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-xl hover:brightness-110 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
          Add Task
        </button>
      </div>

      {/* Filter Panel */}
      <div
        className={cn(
          'mb-6 overflow-hidden transition-all duration-300',
          showFilters ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="flex flex-wrap gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-400">Status:</label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value as FilterState['status'] }))}
              className={selectClass}
            >
              <option value="all">All</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-400">Assignee:</label>
            <select
              id="filter-assignee"
              value={filters.assignee_id}
              onChange={(e) => setFilters((f) => ({ ...f, assignee_id: e.target.value }))}
              className={selectClass}
            >
              <option value="all">All</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      {isLoading ? (
        <div className="flex gap-5 overflow-x-auto pb-4">
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
          <KanbanColumnSkeleton />
        </div>
      ) : (
        <div className="flex gap-5 overflow-x-auto pb-4">
          {columns.map((column) => {
            const config = getStatusConfig(column.id);
            return (
              <div
                key={column.id}
                onDragEnter={(e) => handleDragEnter(e, column.id)}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, column.id)}
                className={cn(
                  'flex min-w-[300px] flex-1 flex-col rounded-2xl border transition-all duration-200',
                  draggingOverStatus === column.id
                    ? 'border-violet-500 bg-violet-500/10 shadow-[0_0_20px_rgba(139,92,246,0.15)] ring-2 ring-violet-500/20'
                    : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.1]'
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', config.bg, config.color.replace('text-', 'bg-'))} />
                    <h3 className="text-sm font-semibold text-white">{column.title}</h3>
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white/[0.06] px-1.5 text-xs font-medium text-slate-400">
                      {column.tasks.length}
                    </span>
                  </div>
                </div>

                {/* Tasks */}
                <div className="flex flex-1 flex-col gap-3 p-3">
                  {column.tasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.06] px-4 py-8 text-center">
                      <Inbox className="mb-2 h-8 w-8 text-slate-600" />
                      <p className="text-xs text-slate-500">No tasks</p>
                    </div>
                  ) : (
                    column.tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
                        onDragOverTask={(e) => handleDragOverTask(e, task.id)}
                        onDropTask={(e) => handleDrop(e, column.id, task.id)}
                        isDraggingOver={draggingOverTaskId === task.id}
                        dropSide={draggingOverTaskId === task.id ? dropSide : null}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Error Fallback */}
      {!isLoading && !tasks && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-16 text-center">
          <AlertTriangle className="mb-4 h-10 w-10 text-red-400" />
          <h3 className="text-lg font-semibold text-white">Failed to load tasks</h3>
          <p className="mt-1.5 text-sm text-slate-400">Please try refreshing the page.</p>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={handleCloseModal}
        projectId={projectId!}
        task={editingTask}
      />
    </div>
  );
}
