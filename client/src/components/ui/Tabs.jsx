import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

export function Tabs({ options, value, onChange, layoutId = 'segmentedTab', className }) {
  return (
    <div
      role="tablist"
      className={cn(
        'inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5',
        className
      )}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.id)}
            className={cn(
              'relative rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
              active
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 rounded-md bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
