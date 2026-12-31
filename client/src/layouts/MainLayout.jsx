import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { TopNavbar } from '../components/TopNavbar';
import { CommandPalette } from '../components/CommandPalette';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { useStudy } from '../hooks/useStudy';
import { cn } from '../utils/cn';

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { preferences, loading, error, refreshAll } = useStudy();

  return (
    <div className="theme-transition flex min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <CommandPalette />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main
          className={cn(
            'flex-1 overflow-x-hidden px-4 sm:px-6 lg:px-8',
            preferences.compactMode ? 'py-4' : 'py-6'
          )}
        >
          <div className="mx-auto max-w-7xl">
            {error && (
              <div className="mb-5">
                <ErrorState
                  title="Unable to sync workspace"
                  message={error}
                  onRetry={refreshAll}
                />
              </div>
            )}

            {loading ? (
              <div className="space-y-5">
                <Skeleton className="h-24 w-full" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                  <Skeleton className="h-24" />
                </div>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <Skeleton className="h-72 lg:col-span-7" />
                  <Skeleton className="h-72 lg:col-span-5" />
                </div>
              </div>
            ) : (
              <Outlet />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
