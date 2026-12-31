import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  FileText,
  LayoutDashboard,
  Moon,
  Search,
  Settings,
  Sun,
  UserCircle,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useStudy } from '../hooks/useStudy';
import { modalBackdropVariants, modalPanelVariants } from '../utils/motion';

export function CommandPalette() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const { subjects, notes } = useStudy();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = useMemo(() => {
    const base = [
      { id: 'nav-dash', label: 'Go to Dashboard', group: 'Navigation', icon: LayoutDashboard, action: () => navigate('/') },
      { id: 'nav-cal', label: 'Go to Calendar', group: 'Navigation', icon: Calendar, action: () => navigate('/calendar') },
      { id: 'nav-notes', label: 'Go to Notes', group: 'Navigation', icon: FileText, action: () => navigate('/notes') },
      { id: 'nav-sub', label: 'Go to Subjects', group: 'Navigation', icon: BookOpen, action: () => navigate('/subjects') },
      { id: 'nav-ana', label: 'Go to Progress & Analytics', group: 'Navigation', icon: BarChart3, action: () => navigate('/analytics') },
      { id: 'nav-not', label: 'Go to Notifications', group: 'Navigation', icon: Bell, action: () => navigate('/notifications') },
      { id: 'nav-set', label: 'Go to Settings', group: 'Navigation', icon: Settings, action: () => navigate('/settings') },
      { id: 'nav-prof', label: 'Go to Profile', group: 'Navigation', icon: UserCircle, action: () => navigate('/profile') },
      {
        id: 'act-theme',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Actions',
        icon: isDark ? Sun : Moon,
        action: toggleTheme,
      },
    ];

    const dynamicSubjects = subjects.slice(0, 6).map((s) => ({
      id: `sub-${s.id}`,
      label: `${s.code} — ${s.name}`,
      group: 'Subjects',
      icon: BookOpen,
      action: () => navigate('/subjects'),
    }));

    const dynamicNotes = notes.slice(0, 6).map((n) => ({
      id: `note-${n.id}`,
      label: n.title,
      group: 'Notes',
      icon: FileText,
      action: () => navigate('/notes'),
    }));

    return [...base, ...dynamicSubjects, ...dynamicNotes];
  }, [navigate, isDark, toggleTheme, subjects, notes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.slice(0, 10);
    return commands
      .filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(q) ||
          cmd.group.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [commands, query]);

  const runCommand = (cmd) => {
    cmd.action();
    setOpen(false);
    setQuery('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
        >
          <motion.div
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-[3px]"
          />

          <motion.div
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filtered[0]) {
                    runCommand(filtered[0]);
                  }
                }}
                placeholder="Type a command or search pages, subjects, notes..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
              />
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-72 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                filtered.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => runCommand(cmd)}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-primary)]" />
                        <span className="truncate font-medium text-[var(--text-primary)]">
                          {cmd.label}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] text-[var(--text-secondary)]">
                        {cmd.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
