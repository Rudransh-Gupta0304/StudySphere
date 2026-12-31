import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ClipboardList,
  Clock,
  Edit3,
  FileText,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useStudy } from '../hooks/useStudy';
import { SUBJECT_COLOR_PRESETS } from '../utils/constants';
import { MOTION_EASE } from '../utils/motion';

function createEmptySubject() {
  return {
    code: '',
    name: '',
    instructor: '',
    credits: 3,
    color: SUBJECT_COLOR_PRESETS[0],
    syllabusCompleted: 0,
    studyHours: 0,
    nextClass: '',
  };
}

export function SubjectsPage() {
  const {
    subjects,
    assignments,
    notes,
    addSubject,
    updateSubject,
    updateSubjectProgress,
    deleteSubject,
  } = useStudy();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(createEmptySubject);
  const [detailSubject, setDetailSubject] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('code');

  const totalCredits = useMemo(
    () => subjects.reduce((sum, s) => sum + (Number(s.credits) || 0), 0),
    [subjects]
  );

  const visibleSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects
      .filter((s) => {
        if (!q) return true;
        return (
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          (s.instructor || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'progress') {
          return (b.syllabusCompleted || 0) - (a.syllabusCompleted || 0);
        }
        if (sortBy === 'hours') {
          return (b.studyHours || 0) - (a.studyHours || 0);
        }
        return a.code.localeCompare(b.code);
      });
  }, [subjects, searchQuery, sortBy]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormState(createEmptySubject());
    setModalOpen(true);
  };

  const openEditModal = (sub) => {
    setEditingId(sub.id);
    setFormState({
      code: sub.code,
      name: sub.name,
      instructor: sub.instructor || '',
      credits: sub.credits || 3,
      color: sub.color || SUBJECT_COLOR_PRESETS[0],
      syllabusCompleted: sub.syllabusCompleted || 0,
      studyHours: sub.studyHours || 0,
      nextClass: sub.nextClass || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.code.trim() || !formState.name.trim()) return;

    const payload = {
      code: formState.code.trim().toUpperCase(),
      name: formState.name.trim(),
      instructor: formState.instructor.trim() || 'TBA',
      credits: Number(formState.credits) || 3,
      color: formState.color,
      syllabusCompleted: Number(formState.syllabusCompleted) || 0,
      studyHours: Number(formState.studyHours) || 0,
      nextClass: formState.nextClass.trim() || 'Schedule flexible',
    };

    if (editingId) {
      updateSubject(editingId, payload);
    } else {
      addSubject(payload);
    }
    setModalOpen(false);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Subjects"
          subtitle="Manage enrolled courses, color coding, syllabus progress, and linked study resources."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add Subject
            </Button>
          }
        />

        {subjects.length > 0 && (
          <div className="theme-transition flex flex-col gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-sm)] sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by course code, name, or instructor..."
                aria-label="Search subjects"
                className="theme-transition h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] pr-3 pl-8.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[var(--text-secondary)]">
                <strong className="font-semibold text-[var(--text-primary)]">
                  {subjects.length}
                </strong>{' '}
                courses ·{' '}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {totalCredits}
                </strong>{' '}
                total credits
              </span>
              <select
                aria-label="Sort subjects"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              >
                <option value="code">Sort: Course Code</option>
                <option value="progress">Sort: Syllabus %</option>
                <option value="hours">Sort: Study Hours</option>
              </select>
            </div>
          </div>
        )}

        {visibleSubjects.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects added yet"
            description="Add your semester courses to organize calendar events, notes, and assignment progress."
            action={
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                Add First Subject
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visibleSubjects.map((subject) => {
                const linkedAssignments = assignments.filter(
                  (a) => a.subjectId === subject.id
                );
                const linkedNotes = notes.filter(
                  (n) => n.subjectId === subject.id
                );

                return (
                  <motion.article
                    key={subject.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.22, ease: MOTION_EASE }}
                    className="theme-transition flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-xl"
                            style={{
                              backgroundColor: `${subject.color}1e`,
                              color: subject.color,
                            }}
                          >
                            <BookOpen className="h-5 w-5" />
                          </div>
                          <div>
                            <span
                              className="inline-block rounded-md px-2 py-0.5 text-[11px] font-bold"
                              style={{
                                backgroundColor: `${subject.color}1e`,
                                color: subject.color,
                              }}
                            >
                              {subject.code}
                            </span>
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                              {subject.credits} Credits • {subject.studyHours}h
                              logged
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(subject)}
                            aria-label={`Edit ${subject.name}`}
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetId(subject.id)}
                            aria-label={`Delete ${subject.name}`}
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-rose-500/12 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h2 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                        {subject.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {subject.instructor}
                      </p>

                      {/* Syllabus Completion */}
                      <div className="mt-4">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="text-[var(--text-secondary)]">
                            Syllabus Progress
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateSubjectProgress(
                                  subject.id,
                                  Math.max(0, subject.syllabusCompleted - 5)
                                )
                              }
                              aria-label={`Decrease ${subject.code} progress`}
                              className="flex h-5 w-5 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-8 text-center font-semibold tabular-nums text-[var(--text-primary)]">
                              {subject.syllabusCompleted}%
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateSubjectProgress(
                                  subject.id,
                                  Math.min(100, subject.syllabusCompleted + 5)
                                )
                              }
                              aria-label={`Increase ${subject.code} progress`}
                              className="flex h-5 w-5 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${subject.syllabusCompleted}%` }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: subject.color }}
                          />
                        </div>
                      </div>

                      {/* Linked counts */}
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs">
                          <ClipboardList className="h-3.5 w-3.5 text-[#F59E0B]" />
                          <span className="text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">
                              {linkedAssignments.length}
                            </strong>{' '}
                            tasks
                          </span>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs">
                          <FileText className="h-3.5 w-3.5 text-[#06B6D4]" />
                          <span className="text-[var(--text-secondary)]">
                            <strong className="text-[var(--text-primary)]">
                              {linkedNotes.length}
                            </strong>{' '}
                            notes
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1.5 truncate">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{subject.nextClass}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setDetailSubject(subject)}
                        className="shrink-0 font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Subject Detail Modal (shows linked assignments & notes) */}
        <Modal
          isOpen={Boolean(detailSubject)}
          onClose={() => setDetailSubject(null)}
          title={
            detailSubject
              ? `${detailSubject.code} — ${detailSubject.name}`
              : 'Subject Details'
          }
          description={detailSubject?.instructor}
          size="md"
        >
          {detailSubject && (() => {
            const linkedAssignments = assignments.filter(
              (a) => a.subjectId === detailSubject.id
            );
            const linkedNotes = notes.filter(
              (n) => n.subjectId === detailSubject.id
            );

            return (
              <div className="space-y-5">
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Associated Assignments ({linkedAssignments.length})
                  </h3>
                  {linkedAssignments.length === 0 ? (
                    <p className="rounded-xl bg-[var(--bg-surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                      No assignments linked to this subject yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {linkedAssignments.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-center justify-between rounded-xl bg-[var(--bg-surface-subtle)] px-3.5 py-2.5 text-sm"
                        >
                          <span
                            className={
                              a.completed
                                ? 'line-through text-[var(--text-secondary)]'
                                : 'font-medium text-[var(--text-primary)]'
                            }
                          >
                            {a.title}
                          </span>
                          <span className="text-xs font-semibold text-[var(--text-secondary)]">
                            {a.progress}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Associated Notes ({linkedNotes.length})
                  </h3>
                  {linkedNotes.length === 0 ? (
                    <p className="rounded-xl bg-[var(--bg-surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                      No notes linked to this subject yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {linkedNotes.map((n) => (
                        <div
                          key={n.id}
                          className="rounded-xl bg-[var(--bg-surface-subtle)] px-3.5 py-2.5"
                        >
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            {n.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                            {n.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </Modal>

        {/* Add / Edit Subject Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingId ? 'Edit Subject' : 'Add New Subject'}
          description="Configure course details, color identity, and syllabus progress."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Course Code
                </label>
                <input
                  type="text"
                  required
                  value={formState.code}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, code: e.target.value }))
                  }
                  placeholder="CS 350"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Subject Name
                </label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Computer Networks"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Instructor
                </label>
                <input
                  type="text"
                  value={formState.instructor}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, instructor: e.target.value }))
                  }
                  placeholder="Dr. Sarah Lin"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Next Class Schedule
                </label>
                <input
                  type="text"
                  value={formState.nextClass}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, nextClass: e.target.value }))
                  }
                  placeholder="Tue & Thu • 10:00 AM"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Credits
                </label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={formState.credits}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, credits: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Study Hours Logged
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formState.studyHours}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, studyHours: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Syllabus Completion ({formState.syllabusCompleted}%)
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={formState.syllabusCompleted}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    syllabusCompleted: Number(e.target.value),
                  }))
                }
                className="w-full accent-[var(--brand-primary)]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
                Subject Color
              </label>
              <div className="flex flex-wrap gap-2.5">
                {SUBJECT_COLOR_PRESETS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormState((p) => ({ ...p, color }))}
                    aria-label={`Select color ${color}`}
                    className="h-7 w-7 rounded-full transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor: color,
                      boxShadow:
                        formState.color === color
                          ? `0 0 0 2px var(--bg-surface), 0 0 0 4px ${color}`
                          : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingId ? 'Save Changes' : 'Add Subject'}
              </Button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          isOpen={Boolean(deleteTargetId)}
          onClose={() => setDeleteTargetId(null)}
          onConfirm={() => {
            if (deleteTargetId) deleteSubject(deleteTargetId);
            setDeleteTargetId(null);
          }}
          title="Delete subject?"
          message="This course will be removed from your enrolled subjects list."
          confirmLabel="Delete Subject"
        />
      </div>
    </PageTransition>
  );
}
