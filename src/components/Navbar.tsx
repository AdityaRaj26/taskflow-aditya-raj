import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn, getInitials } from '@/lib/utils';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLight, setIsLight] = useState(() => {
    return typeof document !== 'undefined' ? document.documentElement.classList.contains('light') : false;
  });

  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.toggle('light');
    setIsLight(root.classList.contains('light'));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/dashboard"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white transition-opacity hover:opacity-80"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            TaskFlow
          </span>
        </Link>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 sm:flex">
          {/* Theme Toggle */}
          <button
            id="theme-toggle"
            onClick={toggleTheme}
            className="flex h-9 px-3 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400 transition-all hover:bg-white/[0.06] hover:text-white"
          >
            {isLight ? "Toggle Black Mode" : "Toggle White Mode"}
          </button>

          {/* User Info */}
          {user && (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] py-1.5 pl-1.5 pr-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-semibold text-white">
                {getInitials(user.name)}
              </div>
              <span className="text-sm font-medium text-slate-300">{user.name}</span>
            </div>
          )}

          {/* Logout */}
          <button
            id="logout-button"
            onClick={handleLogout}
            className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 text-sm font-medium text-slate-400 transition-all hover:border-red-500/20 hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          id="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.03] text-slate-400 sm:hidden"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          'overflow-hidden border-t border-white/[0.06] transition-all duration-300 sm:hidden',
          mobileMenuOpen ? 'max-h-48' : 'max-h-0 border-t-0'
        )}
      >
        <div className="space-y-2 px-4 py-3">
          {user && (
            <div className="flex items-center gap-3 rounded-lg bg-white/[0.03] p-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-semibold text-white">
                {getInitials(user.name)}
              </div>
              <span className="text-sm font-medium text-slate-300">{user.name}</span>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={toggleTheme}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] py-2 text-sm text-slate-400 transition-all hover:text-white"
            >
              {isLight ? "Dark Mode" : "Light Mode"}
            </button>
            <button
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 py-2 text-sm text-red-400 transition-all hover:bg-red-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
