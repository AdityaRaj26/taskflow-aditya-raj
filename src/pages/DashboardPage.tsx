import { Link } from 'react-router-dom';
import { useProjects } from '@/hooks/useProjects';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { ProjectCardSkeleton } from '@/components/Skeletons';
import { FolderKanban, ArrowRight, ListTodo, AlertTriangle } from 'lucide-react';

export default function DashboardPage() {
  const { data: projects, isLoading, isError } = useProjects();

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Projects</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage and organize your team&apos;s work
          </p>
        </div>
        <CreateProjectModal />
      </div>

      {/* Error State */}
      {isError && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 py-16 text-center">
          <AlertTriangle className="mb-4 h-10 w-10 text-red-400" />
          <h3 className="text-lg font-semibold text-white">Failed to load projects</h3>
          <p className="mt-1.5 text-sm text-slate-400">Please check your connection and try again.</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProjectCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && projects?.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] px-6 py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20">
            <FolderKanban className="h-8 w-8 text-violet-400" />
          </div>
          <h3 className="text-lg font-semibold text-white">No projects yet</h3>
          <p className="mt-1.5 max-w-sm text-sm text-slate-400">
            Create your first project to get started organizing your team&apos;s tasks and workflows.
          </p>
        </div>
      )}

      {/* Project Grid */}
      {!isLoading && !isError && projects && projects.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all hover:border-violet-500/20 hover:bg-white/[0.04] hover:shadow-xl hover:shadow-violet-500/5"
            >
              {/* Gradient accent */}
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

              {/* Project Icon */}
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 transition-colors group-hover:from-violet-500/30 group-hover:to-indigo-600/30">
                <FolderKanban className="h-5 w-5 text-violet-400" />
              </div>

              {/* Title */}
              <h3 className="mb-1.5 text-base font-semibold text-white transition-colors group-hover:text-violet-300">
                {project.name}
              </h3>

              {/* Description */}
              <p className="mb-4 line-clamp-2 text-sm text-slate-400 leading-relaxed">
                {project.description}
              </p>

              {/* Footer */}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs text-slate-500">
                  <ListTodo className="h-3.5 w-3.5" />
                  {project.task_count ?? 0} tasks
                </span>
                <span className="flex items-center gap-1 text-xs font-medium text-violet-400 opacity-0 transition-all group-hover:opacity-100">
                  Open
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
