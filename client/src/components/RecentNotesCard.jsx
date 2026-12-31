import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Pin } from 'lucide-react';
import { staggerItem } from '../utils/motion';

export function RecentNotesCard({ notes, subjectsMap }) {
  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Recent Notes
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Pinned and recently edited
          </p>
        </div>
        <Link
          to="/notes"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)] hover:underline"
        >
          All notes
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {notes.length === 0 ? (
        <p className="px-5 py-7 text-center text-xs text-[var(--text-secondary)]">
          No notes created yet.
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {notes.slice(0, 3).map((note) => {
            const subject = note.subjectId ? subjectsMap[note.subjectId] : null;
            const accent = subject?.color || '#2563EB';
            return (
              <Link
                key={note.id}
                to="/notes"
                className="theme-transition block px-5 py-3.5 hover:bg-[var(--bg-surface-hover)]/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 text-[11px] font-medium"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    {subject ? subject.code : 'General'}
                  </span>
                  {note.pinned && (
                    <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  )}
                </div>
                <h3 className="mt-1.5 truncate text-sm font-medium text-[var(--text-primary)]">
                  {note.title}
                </h3>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {note.content}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
