import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCreateProject } from '@/hooks/useProjects';
import { Modal } from './Modal';
import { Plus, Loader2 } from 'lucide-react';

const projectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters').max(50),
  description: z.string().min(10, 'Description must be at least 10 characters').max(500),
});

type ProjectFormData = z.infer<typeof projectSchema>;

export function CreateProjectModal() {
  const [isOpen, setIsOpen] = useState(false);
  const createProject = useCreateProject();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
  });

  const onSubmit = async (data: ProjectFormData) => {
    try {
      await createProject.mutateAsync(data);
      reset();
      setIsOpen(false);
    } catch {
      // Error handling via React Query
    }
  };

  return (
    <>
      <button
        id="create-project-button"
        onClick={() => setIsOpen(true)}
        className="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-xl hover:shadow-violet-500/30 hover:brightness-110 active:scale-[0.98]"
      >
        <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
        New Project
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create New Project">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="project-name" className="mb-1.5 block text-sm font-medium text-slate-300">
              Project Name
            </label>
            <input
              id="project-name"
              {...register('name')}
              placeholder="e.g. Marketing Website Redesign"
              className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="project-description" className="mb-1.5 block text-sm font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="project-description"
              {...register('description')}
              rows={3}
              placeholder="What is this project about?"
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-red-400">{errors.description.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-xl border border-white/[0.08] px-4 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/[0.03] hover:text-white"
            >
              Cancel
            </button>
            <button
              id="submit-project"
              type="submit"
              disabled={createProject.isPending}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-xl hover:brightness-110 disabled:opacity-50"
            >
              {createProject.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
