import { cn } from '../../utils/cn';

const baseControlClasses =
  'theme-transition w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 disabled:opacity-60';

export function FormField({ label, htmlFor, error, hint, children, className }) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
      )}
      {children}
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>
      )}
      {!error && hint && (
        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{hint}</p>
      )}
    </div>
  );
}

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(baseControlClasses, 'h-9 px-3', className)}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(baseControlClasses, 'h-9 px-2.5 cursor-pointer', className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      className={cn(baseControlClasses, 'px-3 py-2 leading-relaxed', className)}
      {...props}
    />
  );
}
