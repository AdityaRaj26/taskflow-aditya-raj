import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

/** Main app layout with navbar and content area */
export function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
