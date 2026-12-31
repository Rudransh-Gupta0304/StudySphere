import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { EVENT_CATEGORIES } from '../utils/constants';
import { staggerItem } from '../utils/motion';

function formatEventDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatEventTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function UpcomingEventsCard({ events, subjectsMap }) {
  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Upcoming Events
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Next academic milestones
          </p>
        </div>
        <Link
          to="/calendar"
          className="text-xs font-medium text-[var(--brand-primary)] hover:underline"
        >
          Manage
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="px-5 py-7 text-center text-xs text-[var(--text-secondary)]">
          No upcoming events scheduled.
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {events.slice(0, 4).map((event) => {
            const cat =
              EVENT_CATEGORIES[event.category] || EVENT_CATEGORIES.classes;
            const subject = event.subjectId ? subjectsMap[event.subjectId] : null;
            return (
              <div
                key={event.id}
                className="theme-transition flex items-center justify-between gap-3 px-5 py-3 hover:bg-[var(--bg-surface-hover)]/60"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                      {event.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {subject ? `${subject.code} · ` : ''}
                      {formatEventDate(event.start)} at{' '}
                      {formatEventTime(event.start)}
                    </p>
                  </div>
                </div>
                <span
                  className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium"
                  style={{ backgroundColor: cat.softBg, color: cat.color }}
                >
                  {cat.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
