import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCheck,
  ChevronDown,
  FileText,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useStudy } from '../hooks/useStudy';
import { useAuth } from '../hooks/useAuth';
import { EVENT_CATEGORIES } from '../utils/constants';
import { dropdownVariants } from '../utils/motion';

const routeTitles = {
  '/': 'Dashboard',
  '/calendar': 'Calendar',
  '/notes': 'Notes',
  '/subjects': 'Subjects',
  '/analytics': 'Progress & Analytics',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
  '/profile': 'Profile',
};

function getInitials(name = 'Student') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function TopNavbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    profile,
    notifications,
    notes,
    subjects,
    events,
    markNotificationRead,
    markAllNotificationsRead,
  } = useStudy();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const profileRef = useRef(null);

  const pageTitle = routeTitles[location.pathname] || 'StudySphere';
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setSearchFocused(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    notes.forEach((n) => {
      if (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        results.push({
          id: `note-${n.id}`,
          label: n.title,
          type: 'Note',
          to: '/notes',
          icon: FileText,
        });
      }
    });

    subjects.forEach((s) => {
      if (
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
      ) {
        results.push({
          id: `sub-${s.id}`,
          label: `${s.code} — ${s.name}`,
          type: 'Subject',
          to: '/subjects',
          icon: BookOpen,
        });
      }
    });

    events.forEach((e) => {
      if (e.title.toLowerCase().includes(q)) {
        results.push({
          id: `evt-${e.id}`,
          label: e.title,
          type: 'Event',
          to: '/calendar',
          icon: Calendar,
        });
      }
    });

    return results.slice(0, 6);
  }, [query, notes, subjects, events]);

  return (
    <header className="theme-transition sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-navbar)] px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile drawer button + current route title */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
          {pageTitle}
        </span>
      </div>

      {/* Center: Global Search */}
      <div ref={searchRef} className="relative hidden max-w-sm flex-1 md:block">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, subjects, events..."
            aria-label="Search workspace"
            className="theme-transition h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] pr-8 pl-8.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <AnimatePresence>
          {searchFocused && query.trim().length > 0 && (
            <motion.div
              variants={dropdownVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute top-10 right-0 left-0 z-40 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-lg)]"
            >
              {searchResults.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-[var(--text-secondary)]">
                  No matches found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="space-y-0.5">
                  {searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          navigate(item.to);
                          setSearchFocused(false);
                          setQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                          <span className="truncate font-medium text-[var(--text-primary)]">
                            {item.label}
                          </span>
                        </span>
                        <span className="shrink-0 rounded bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                          {item.type}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Theme toggle, Notifications dropdown, User Profile menu */}
      <div className="flex items-center gap-2">
        <ThemeToggle className="h-8 w-8 rounded-lg px-0" />

        {/* Notification Popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(false);
              setNotifOpen((prev) => !prev);
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={notifOpen}
            className="theme-transition relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white ring-2 ring-[var(--bg-surface)]">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute top-10 right-0 z-40 w-80 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)] sm:w-96"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Notifications
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {unreadCount} unread
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-[var(--text-secondary)]">
                      You&apos;re all caught up.
                    </p>
                  ) : (
                    notifications.slice(0, 4).map((notif) => {
                      const cat =
                        EVENT_CATEGORIES[notif.category] ||
                        EVENT_CATEGORIES.classes;
                      return (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(notif.id);
                            setNotifOpen(false);
                            navigate('/notifications');
                          }}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                        >
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                              {notif.title}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                              {notif.description}
                            </p>
                          </div>
                          {!notif.read && (
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]" />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="border-t border-[var(--border-subtle)] px-4 py-2.5 text-center">
                  <Link
                    to="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-medium text-[var(--brand-primary)] hover:underline"
                  >
                    View all notifications
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Dropdown Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((prev) => !prev);
            }}
            aria-label="Account menu"
            aria-expanded={profileOpen}
            className="theme-transition flex h-8 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pr-2 pl-1 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <div
              className="flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white"
              style={{ backgroundColor: profile.avatarColor || '#2563EB' }}
            >
              {getInitials(profile.name)}
            </div>
            <span className="hidden max-w-[110px] truncate text-xs font-medium text-[var(--text-primary)] sm:inline">
              {profile.name}
            </span>
            <ChevronDown className="hidden h-3.5 w-3.5 text-[var(--text-secondary)] sm:inline" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="absolute top-10 right-0 z-40 w-56 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-[var(--shadow-lg)]"
              >
                <div className="border-b border-[var(--border-subtle)] px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {profile.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-secondary)]">
                    {profile.email}
                  </p>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    <UserCircle className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
                    Settings
                  </Link>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
