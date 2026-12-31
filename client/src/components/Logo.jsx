import logoUrl from '../assets/logo.svg';
import { cn } from '../utils/cn';

export function Logo({ compact = false, className }) {
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <img
        src={logoUrl}
        alt="StudySphere logo"
        className="h-8 w-8 shrink-0 rounded-lg shadow-sm"
      />
      {!compact && (
        <div className="flex flex-col leading-none overflow-hidden">
          <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            Study<span className="text-[var(--brand-primary)]">Sphere</span>
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)] whitespace-nowrap">
            Academic Workspace
          </span>
        </div>
      )}
    </div>
  );
}
