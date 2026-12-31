import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '../../utils/cn';

const placementClasses = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
};

export function Tooltip({
  content,
  placement = 'top',
  disabled = false,
  children,
  className,
}) {
  const [visible, setVisible] = useState(false);

  if (disabled || !content) {
    return children;
  }

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      <AnimatePresence>
        {visible && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.14 }}
            className={cn(
              'pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--text-primary)] px-2 py-1 text-[11px] font-medium text-[var(--bg-surface)] shadow-[var(--shadow-md)]',
              placementClasses[placement] || placementClasses.top
            )}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
