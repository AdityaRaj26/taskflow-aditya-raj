import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'high':
      return 'text-red-400 bg-red-400/10 border-red-400/20';
    case 'medium':
      return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
    case 'low':
      return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
    default:
      return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
  }
}

export function getStatusConfig(status: string): { label: string; color: string; bg: string } {
  switch (status) {
    case 'todo':
      return { label: 'To Do', color: 'text-slate-400', bg: 'bg-slate-400/10' };
    case 'in_progress':
      return { label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-400/10' };
    case 'done':
      return { label: 'Done', color: 'text-emerald-400', bg: 'bg-emerald-400/10' };
    default:
      return { label: status, color: 'text-slate-400', bg: 'bg-slate-400/10' };
  }
}
