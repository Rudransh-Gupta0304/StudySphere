import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

export function ToggleSwitch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/40 cursor-pointer',
        checked ? 'bg-[var(--brand-primary)]' : 'bg-[var(--border-strong)]'
      )}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 520, damping: 32 }}
        className={cn(
          'block h-5 w-5 rounded-full bg-white shadow-sm',
          checked ? 'ml-auto' : 'mr-auto'
        )}
      />
    </button>
  );
}
