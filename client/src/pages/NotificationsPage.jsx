import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Check, CheckCheck, Search, Trash2 } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useStudy } from '../hooks/useStudy';
import { EVENT_CATEGORIES } from '../utils/constants';
import { cn } from '../utils/cn';
import { MOTION_EASE } from '../utils/motion';

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
  } = useStudy();

  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((n) => {
      if (filter === 'unread' && n.read) return false;
      if (filter !== 'all' && filter !== 'unread' && n.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.description || '').toLowerCase().includes(q)
      );
    });
  }, [notifications, filter, searchQuery]);

  const filterOptions = [
    { id: 'all', label: `All (${notifications.length})` },
    { id: 'unread', label: `Unread (${unreadCount})` },
    { id: 'exams', label: 'Exams' },
    { id: 'assignments', label: 'Assignments' },
    { id: 'study', label: 'Study Goals' },
    { id: 'classes', label: 'Classes' },
  ];

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Notifications"
          subtitle="In-app academic alerts for upcoming exams, assignment deadlines, and study milestones."
          action={
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button variant="secondary" onClick={markAllNotificationsRead}>
                  <CheckCheck className="h-4 w-4" />
                  Mark all as read
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  variant="ghost"
                  onClick={clearAllNotifications}
                  className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear all
                </Button>
              )}
            </div>
          }
        />

        {/* Filter & Search Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  filter === opt.id
                    ? 'bg-[var(--brand-primary)] text-white dark:text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notifications..."
              aria-label="Search notifications"
              className="theme-transition h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pr-3 pl-8.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:outline-none"
            />
          </div>
        </div>

        {/* Notification List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications to show"
            description={
              filter === 'unread'
                ? 'You have read all your notifications.'
                : 'Your in-app notification center is completely clear.'
            }
          />
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((notif) => {
                const cat =
                  EVENT_CATEGORIES[notif.category] || EVENT_CATEGORIES.classes;

                return (
                  <motion.div
                    key={notif.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className={cn(
                      'theme-transition flex flex-col gap-3 rounded-2xl border p-4 shadow-[var(--shadow-sm)] sm:flex-row sm:items-start sm:justify-between',
                      notif.read
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                        : 'border-[var(--brand-primary)]/30 bg-[var(--bg-surface)]'
                    )}
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: cat.softBg,
                          color: cat.color,
                        }}
                      >
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {notif.title}
                          </p>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: cat.softBg,
                              color: cat.color,
                            }}
                          >
                            {cat.label}
                          </span>
                          {!notif.read && (
                            <span className="h-2 w-2 rounded-full bg-[var(--brand-primary)]" />
                          )}
                        </div>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {notif.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                      {!notif.read && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => markNotificationRead(notif.id)}
                        >
                          <Check className="h-3.5 w-3.5" />
                          Read
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteNotification(notif.id)}
                        aria-label={`Delete ${notif.title}`}
                        className="text-[var(--text-secondary)] hover:bg-rose-500/10 hover:text-rose-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
