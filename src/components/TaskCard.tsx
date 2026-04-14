import { useState } from 'react';
import { cn, getPriorityColor, getInitials, formatDate } from '@/lib/utils';
import type { Task, TaskStatus } from '@/types';
import { Calendar, Flag, Pencil, Trash2 } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onDragOverTask?: (e: React.DragEvent) => void;
  onDropTask?: (e: React.DragEvent) => void;
  isDraggingOver?: boolean;
  dropSide?: 'top' | 'bottom' | null;
}

export function TaskCard({ 
  task, 
  onEdit, 
  onDelete, 
  onStatusChange,
  onDragOverTask,
  onDropTask,
  isDraggingOver,
  dropSide
}: TaskCardProps) {
  const [isDragging, setIsDragging] = useState(false);

  const nextStatus: Record<TaskStatus, TaskStatus> = {
    todo: 'in_progress',
    in_progress: 'done',
    done: 'todo',
  };

  const statusButtonLabel: Record<TaskStatus, string> = {
    todo: 'Start',
    in_progress: 'Complete',
    done: 'Reopen',
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', JSON.stringify({ taskId: task.id, sourceStatus: task.status }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={onDragOverTask}
      onDrop={onDropTask}
      className={cn(
        'group relative cursor-grab rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-all hover:border-white/[0.1] hover:bg-white/[0.04] active:cursor-grabbing',
        isDragging && 'opacity-50 border-violet-500/50 bg-violet-500/5'
      )}
    >
      {/* Reorder Insertion Indicator */}
      {isDraggingOver && dropSide && (
        <div
          className={cn(
            'absolute left-0 right-0 h-1 bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)] z-10',
            dropSide === 'top' ? '-top-1.5' : '-bottom-1.5'
          )}
        />
      )}

      {/* Header: Priority + Actions */}
      <div className="mb-3 flex items-center justify-between">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
            getPriorityColor(task.priority)
          )}
        >
          <Flag className="h-3 w-3" />
          {task.priority}
        </span>

        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            onClick={() => onEdit(task)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-white"
            title="Edit task"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
            title="Delete task"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Title */}
      <h4 className="mb-1.5 text-sm font-semibold text-white leading-snug">{task.title}</h4>

      {/* Description */}
      <p className="mb-3 line-clamp-2 text-xs text-slate-400 leading-relaxed">{task.description}</p>

      {/* Footer: Assignee + Due Date + Status Action */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Assignee */}
          {task.assignee ? (
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-[10px] font-bold text-white"
              title={task.assignee.name}
            >
              {getInitials(task.assignee.name)}
            </div>
          ) : (
            <div
              className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-white/[0.1] text-[10px] text-slate-500"
              title="Unassigned"
            >
              ?
            </div>
          )}

          {/* Due Date */}
          {task.due_date && (
            <span className="flex items-center gap-1 text-[11px] text-slate-500">
              <Calendar className="h-3 w-3" />
              {formatDate(task.due_date)}
            </span>
          )}
        </div>

        {/* Quick Status Toggle */}
        <button
          onClick={() => onStatusChange(task.id, nextStatus[task.status])}
          className={cn(
            'rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all',
            task.status === 'todo' && 'bg-slate-500/10 text-slate-400 hover:bg-slate-500/20',
            task.status === 'in_progress' && 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20',
            task.status === 'done' && 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
          )}
        >
          {statusButtonLabel[task.status]}
        </button>
      </div>
    </div>
  );
}
