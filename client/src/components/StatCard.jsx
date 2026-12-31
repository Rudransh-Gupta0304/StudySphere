import { motion } from 'motion/react';
import { BookOpen, CheckCircle2, Clock, GraduationCap } from 'lucide-react';
import { AnimatedNumber } from './ui/AnimatedNumber';
import { staggerItem } from '../utils/motion';

const iconMap = {
  clock: Clock,
  check: CheckCircle2,
  book: BookOpen,
  exam: GraduationCap,
};

export function StatCard({
  label,
  numericValue,
  decimals = 0,
  suffix = '',
  badgeText,
  subtitle,
  color = '#2563EB',
  icon = 'clock',
}) {
  const Icon = iconMap[icon] || Clock;

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -2, transition: { duration: 0.14 } }}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {label}
        </span>
        <Icon className="h-4 w-4 shrink-0" style={{ color }} />
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          <AnimatedNumber
            value={numericValue}
            decimals={decimals}
            suffix={suffix}
          />
        </p>
        {badgeText && (
          <span
            className="inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: `${color}16`, color }}
          >
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 truncate text-xs text-[var(--text-secondary)]">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
