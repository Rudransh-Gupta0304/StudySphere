import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { Tooltip } from './ui/Tooltip';
import { useStudy } from '../hooks/useStudy';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../utils/cn';
import { MOTION_EASE } from '../utils/motion';

const primaryNavigation = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Calendar', to: '/calendar', icon: Calendar },
  { label: 'Notes', to: '/notes', icon: FileText },
  { label: 'Subjects', to: '/subjects', icon: BookOpen },
  { label: 'Progress & Analytics', to: '/analytics', icon: BarChart3 },
];

const accountNavigation = [
  { label: 'Notifications', to: '/notifications', icon: Bell, badge: true },
  { label: 'Profile', to: '/profile', icon: UserCircle },
  { label: 'Settings', to: '/settings', icon: Settings },
];

function getInitials(name = 'Student') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function NavItem({ item, collapsed, unreadCount, onNavigate }) {
  const Icon = item.icon;
  const linkNode = (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      aria-label={item.label}
      className={({ isActive }) =>
        cn(
          'group relative flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150',
          collapsed ? 'justify-center px-2' : 'justify-between',
          isActive
            ? 'text-[var(--brand-primary)]'
            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="activeNavIndicator"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-xl bg-[var(--brand-primary-soft)]"
            />
          )}

          <span className="relative z-10 flex items-center gap-3 min-w-0">
            <motion.span
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.15 }}
              className="flex shrink-0 items-center justify-center"
            >
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  isActive
                    ? 'text-[var(--brand-primary)]'
                    : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                )}
              />
            </motion.span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </span>

          {item.badge && unreadCount > 0 && (
            <span
              className={cn(
                'relative z-10 inline-flex items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white',
                collapsed
                  ? 'absolute top-1.5 right-1.5 h-2 w-2 p-0'
                  : 'h-5 min-w-5 px-1.5'
              )}
            >
              {collapsed ? '' : unreadCount}
            </span>
          )}
        </>
      )}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip content={item.label} placement="right" className="w-full">
        {linkNode}
      </Tooltip>
    );
  }

  return linkNode;
}

export function Sidebar({ isOpen, onClose, collapsed, onToggleCollapse }) {
  const { profile, notifications } = useStudy();
  const { logout } = useAuth();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const initials = getInitials(profile.name);

  const sidebarContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col">
        {/* Header */}
        <div
          className={cn(
            'flex h-14 items-center border-b border-[var(--border-subtle)] px-4',
            isCompact ? 'justify-center' : 'justify-between'
          )}
        >
          <Logo compact={isCompact} />
          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        {/* Expand button when collapsed */}
        {isCompact && (
          <div className="flex justify-center border-b border-[var(--border-subtle)] py-2">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {!isCompact && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Workspace
              </p>
            )}
            {primaryNavigation.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                collapsed={isCompact}
                unreadCount={unreadCount}
                onNavigate={isMobile ? onClose : undefined}
              />
            ))}
          </div>

          <div className="space-y-1">
            {!isCompact && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Account
              </p>
            )}
            {accountNavigation.map((item) => (
              <NavItem
                key={item.to}
                item={item}
                collapsed={isCompact}
                unreadCount={unreadCount}
                onNavigate={isMobile ? onClose : undefined}
              />
            ))}
          </div>
        </nav>

        {/* User Profile Footer & Sign Out */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] p-3">
          <NavLink
            to="/profile"
            onClick={isMobile ? onClose : undefined}
            className={cn(
              'theme-transition flex items-center gap-3 rounded-xl bg-[var(--bg-surface-subtle)] p-2 hover:bg-[var(--bg-surface-hover)]',
              isCompact && 'justify-center p-2'
            )}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: profile.avatarColor || '#2563EB' }}
            >
              {initials}
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {profile.name}
                </p>
                <p className="truncate text-[11px] text-[var(--text-secondary)]">
                  {profile.course}
                </p>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={() => {
              if (isMobile) onClose();
              logout();
            }}
            title="Sign out"
            className={cn(
              'theme-transition flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer',
              isCompact && 'justify-center px-2'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isCompact && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        aria-label="Primary Navigation"
        initial={false}
        animate={{ width: collapsed ? 74 : 256 }}
        transition={{ duration: 0.24, ease: MOTION_EASE }}
        className="theme-transition hidden shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] lg:block"
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
              className="fixed inset-0 bg-slate-950/55 backdrop-blur-[3px]"
            />
            <motion.aside
              aria-label="Mobile Navigation"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: MOTION_EASE }}
              className="theme-transition fixed inset-y-0 left-0 z-10 w-72 border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] shadow-[var(--shadow-lg)]"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
