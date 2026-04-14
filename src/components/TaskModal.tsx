import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from './Modal';
import { useCreateTask, useUpdateTask } from '@/hooks/useTasks';
import { useUsers } from '@/hooks/useUsers';
import { Loader2 } from 'lucide-react';
import type { Task } from '@/types';

// ─── Schema ──────────────────────────────────────────────────────────────────

const taskSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters').max(100),
  description: z.string().min(5, 'Description must be at least 5 characters').max(1000),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  assignee_id: z.string().nullable(),
  due_date: z.string().nullable(),
});

type TaskFormData = z.infer<typeof taskSchema>;

// ─── Props ───────────────────────────────────────────────────────────────────

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  task?: Task | null; // null = create mode
}

// ─── Component ───────────────────────────────────────────────────────────────

export function TaskModal({ isOpen, onClose, projectId, task }: TaskModalProps) {
  const isEditing = !!task;
  const createTask = useCreateTask(projectId);
  const updateTask = useUpdateTask(projectId);
  const { data: users = [] } = useUsers();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignee_id: task.assignee_id ?? '',
          due_date: task.due_date ? task.due_date.split('T')[0] : '',
        }
      : {
          title: '',
          description: '',
          status: 'todo',
          priority: 'medium',
          assignee_id: '',
          due_date: '',
        },
  });

  // Reset form when task changes
  useEffect(() => {
    if (isOpen) {
      if (task) {
        reset({
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assignee_id: task.assignee_id ?? '',
          due_date: task.due_date ? task.due_date.split('T')[0] : '',
        });
      } else {
        reset({
          title: '',
          description: '',
          status: 'todo',
          priority: 'medium',
          assignee_id: '',
          due_date: '',
        });
      }
    }
  }, [task, isOpen, reset]);

  const isPending = createTask.isPending || updateTask.isPending;

  const onSubmit = async (data: TaskFormData) => {
    const payload = {
      ...data,
      assignee_id: data.assignee_id || null,
      due_date: data.due_date ? `${data.due_date}T00:00:00Z` : null,
    };

    try {
      if (isEditing && task) {
        await updateTask.mutateAsync({ taskId: task.id, data: payload });
      } else {
        await createTask.mutateAsync(payload);
      }
      reset();
      onClose();
    } catch {
      // Handled by React Query
    }
  };

  const inputClass =
    'w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20';

  const selectClass =
    'w-full appearance-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 [&>option]:bg-slate-900 [&>option]:text-white';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create Task'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Title */}
        <div>
          <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium text-slate-300">
            Title
          </label>
          <input
            id="task-title"
            {...register('title')}
            placeholder="e.g. Implement user authentication"
            className={inputClass}
          />
          {errors.title && <p className="mt-1.5 text-xs text-red-400">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="task-description" className="mb-1.5 block text-sm font-medium text-slate-300">
            Description
          </label>
          <textarea
            id="task-description"
            {...register('description')}
            rows={3}
            placeholder="Describe the task in detail..."
            className={`${inputClass} resize-none`}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-red-400">{errors.description.message}</p>
          )}
        </div>

        {/* Status + Priority Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium text-slate-300">
              Status
            </label>
            <select id="task-status" {...register('status')} className={selectClass}>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div>
            <label htmlFor="task-priority" className="mb-1.5 block text-sm font-medium text-slate-300">
              Priority
            </label>
            <select id="task-priority" {...register('priority')} className={selectClass}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Assignee + Due Date Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="task-assignee" className="mb-1.5 block text-sm font-medium text-slate-300">
              Assignee
            </label>
            <select id="task-assignee" {...register('assignee_id')} className={selectClass}>
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="task-due-date" className="mb-1.5 block text-sm font-medium text-slate-300">
              Due Date
            </label>
            <input
              id="task-due-date"
              type="date"
              {...register('due_date')}
              className={`${inputClass} [color-scheme:dark]`}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/[0.03] hover:text-white"
          >
            Cancel
          </button>
          <button
            id="submit-task"
            type="submit"
            disabled={isPending}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-xl hover:brightness-110 disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEditing ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
