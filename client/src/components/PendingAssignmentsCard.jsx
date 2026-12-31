import { AnimatePresence, motion } from 'motion/react';
import { Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { Badge } from './Badge';
import { Button } from './ui/Button';
import { COMPLETED_COLOR } from '../utils/constants';
import { staggerItem } from '../utils/motion';

const priorityVariants = {
  High: 'rose',
  Medium: 'amber',
  Low: 'emerald',
};

export function PendingAssignmentsCard({
  assignments,
  subjectsMap,
  onToggleComplete,
  onEdit,
  onDelete,
  onAddClick,
}) {
  const pendingCount = assignments.filter((a) => !a.completed).length;

  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Assignments &amp; Deadlines
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {pendingCount} pending of {assignments.length} total
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={onAddClick}>
          <Plus className="h-3.5 w-3.5" />
          Add Task
        </Button>
      </div>

      {assignments.length === 0 ? (
        <p className="px-5 py-8 text-center text-xs text-[var(--text-secondary)]">
          No assignments yet. Click &ldquo;Add Task&rdquo; to track your next
          deadline.
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          <AnimatePresence initial={false}>
            {assignments.map((item) => {
              const subject = item.subjectId
                ? subjectsMap[item.subjectId]
                : null;
              const barColor = item.completed
                ? COMPLETED_COLOR
                : subject?.color || '#2563EB';

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="theme-transition group px-5 py-3.5 hover:bg-[var(--bg-surface-hover)]/60"
                >
                  <div className="flex items-start gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => onToggleComplete(item.id)}
                      aria-label={
                        item.completed
                          ? `Mark ${item.title} incomplete`
                          : `Mark ${item.title} complete`
                      }
                      className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer"
                      style={{
                        borderColor: item.completed
                          ? COMPLETED_COLOR
                          : 'var(--border-strong)',
                        backgroundColor: item.completed
                          ? COMPLETED_COLOR
                          : 'transparent',
                      }}
                    >
                      {item.completed && (
                        <Check className="h-3 w-3 text-white stroke-[3]" />
                      )}
                    </motion.button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              item.completed
                                ? 'line-through text-[var(--text-secondary)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {subject && (
                              <span
                                className="font-medium"
                                style={{ color: subject.color }}
                              >
                                {subject.code}
                              </span>
                            )}
                            {subject ? ' · ' : ''}
                            Due {item.dueDate}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Badge
                            variant={
                              item.completed
                                ? 'sky'
                                : priorityVariants[item.priority] || 'neutral'
                            }
                          >
                            {item.completed ? 'Done' : item.priority}
                          </Badge>
                          {onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(item)}
                              aria-label={`Edit ${item.title}`}
                              className="rounded-md p-1 text-[var(--text-secondary)] opacity-0 transition-opacity hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => onDelete(item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="rounded-md p-1 text-[var(--text-secondary)] opacity-0 transition-opacity hover:bg-rose-500/12 hover:text-rose-500 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 flex items-center gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.progress}%` }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: barColor }}
                          />
                        </div>
                        <span className="w-8 text-right text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
                          {item.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.section>
  );
}
