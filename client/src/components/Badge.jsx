import { cn } from '../utils/cn';

const variantStyles = {
  neutral: 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]',
  indigo: 'bg-indigo-500/12 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
  emerald: 'bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
  amber: 'bg-amber-500/12 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
  rose: 'bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
  sky: 'bg-sky-500/12 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
  violet: 'bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300',
};

export function Badge({ children, variant = 'neutral', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        variantStyles[variant] || variantStyles.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}
