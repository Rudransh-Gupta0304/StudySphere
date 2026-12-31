import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { EVENT_CATEGORIES } from '../utils/constants';
import { staggerItem } from '../utils/motion';

function formatTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ScheduleCard({ events, subjectsMap }) {
  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Today&apos;s Schedule
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {events.length} {events.length === 1 ? 'session' : 'sessions'} today
          </p>
        </div>
        <Link
          to="/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)] hover:underline"
        >
          Calendar
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {events.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            No sessions scheduled today
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Add a class or study block from your calendar to structure your day.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {events.map((event) => {
            const cat =
              EVENT_CATEGORIES[event.category] || EVENT_CATEGORIES.classes;
            const subject = event.subjectId ? subjectsMap[event.subjectId] : null;
            return (
              <div
                key={event.id}
                className="theme-transition flex flex-col gap-2 px-5 py-3.5 hover:bg-[var(--bg-surface-hover)]/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="mt-1 h-8 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium tabular-nums text-[var(--text-primary)]">
                        {formatTime(event.start)} – {formatTime(event.end)}
                      </span>
                      {subject && (
                        <span
                          className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                          style={{
                            backgroundColor: `${subject.color}18`,
                            color: subject.color,
                          }}
                        >
                          {subject.code}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-sm font-medium text-[var(--text-primary)]">
                      {event.title}
                    </p>
                    {event.location && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </p>
                    )}
                  </div>
                </div>

                <span
                  className="self-start rounded-md px-2 py-0.5 text-[11px] font-medium sm:self-center shrink-0"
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
