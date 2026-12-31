import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Copy,
  CopyPlus,
  Edit3,
  FileText,
  Pin,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useStudy } from '../hooks/useStudy';
import { cn } from '../utils/cn';
import { MOTION_EASE } from '../utils/motion';

function getNoteMetrics(content = '') {
  const words = content.trim() ? content.trim().split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return { words, minutes };
}

function createEmptyNote(defaultSubjectId = '') {
  return {
    title: '',
    subjectId: defaultSubjectId,
    content: '',
    tags: [],
    tagInput: '',
    pinned: false,
  };
}

export function NotesPage() {
  const {
    notes,
    subjects,
    addNote,
    updateNote,
    deleteNote,
    togglePinNote,
    showToast,
  } = useStudy();

  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [selectedTag, setSelectedTag] = useState('');
  const [sortBy, setSortBy] = useState('updated');
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(() => createEmptyNote());
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const subjectsMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const tagCounts = useMemo(() => {
    const counts = new Map();
    notes.forEach((n) => {
      (n.tags || []).forEach((t) => {
        counts.set(t, (counts.get(t) || 0) + 1);
      });
    });
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes
      .filter((note) => {
        if (pinnedOnly && !note.pinned) return false;
        if (subjectFilter !== 'all' && note.subjectId !== subjectFilter) {
          return false;
        }
        if (selectedTag && !(note.tags || []).includes(selectedTag)) {
          return false;
        }
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q) ||
          note.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }, [notes, searchQuery, subjectFilter, selectedTag, sortBy, pinnedOnly]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormState(createEmptyNote(subjects[0]?.id || ''));
    setEditorOpen(true);
  };

  const openEditModal = (note) => {
    setEditingId(note.id);
    setFormState({
      title: note.title,
      subjectId: note.subjectId || '',
      content: note.content,
      tags: note.tags || [],
      tagInput: '',
      pinned: Boolean(note.pinned),
    });
    setEditorOpen(true);
  };

  const handleAddTag = () => {
    const tag = formState.tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!tag || formState.tags.includes(tag)) {
      setFormState((p) => ({ ...p, tagInput: '' }));
      return;
    }
    setFormState((p) => ({
      ...p,
      tags: [...p.tags, tag],
      tagInput: '',
    }));
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormState((p) => ({
      ...p,
      tags: p.tags.filter((t) => t !== tagToRemove),
    }));
  };

  const handleCopyNote = async (note) => {
    try {
      await navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
      showToast('Note copied to clipboard', 'info');
    } catch {
      showToast('Unable to access clipboard', 'error');
    }
  };

  const handleDuplicateNote = async (note) => {
    await addNote({
      title: `${note.title} (Copy)`,
      subjectId: note.subjectId || '',
      content: note.content,
      tags: note.tags || [],
      pinned: false,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.title.trim()) return;

    const payload = {
      title: formState.title.trim(),
      subjectId: formState.subjectId,
      content: formState.content.trim(),
      tags: formState.tags,
      pinned: formState.pinned,
    };

    if (editingId) {
      updateNote(editingId, payload);
    } else {
      addNote(payload);
    }
    setEditorOpen(false);
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="My Notes"
          subtitle="Capture lecture summaries, exam study sheets, and searchable revision notes."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              New Note
            </Button>
          }
        />

        {/* Toolbar: Search, Subject Filter, Pinned, Sort */}
        <div className="theme-transition flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes by title, content, or #tag..."
              className="theme-transition h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              <option value="all">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort notes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
            >
              <option value="updated">Sort: Last Updated</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={() => setPinnedOnly((p) => !p)}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer',
                pinnedOnly
                  ? 'border-amber-500/40 bg-amber-500/12 text-amber-600 dark:text-amber-400'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Pin className="h-3.5 w-3.5" />
              Pinned
            </button>
          </div>
        </div>

        {/* Tag Filter Chips */}
        {tagCounts.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag('')}
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                !selectedTag
                  ? 'bg-[var(--brand-primary)] text-white dark:text-slate-950'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              All Tags
            </button>
            {tagCounts.map(({ tag, count }) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? '' : tag)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-[var(--brand-primary)] text-white dark:text-slate-950'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  #{tag} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Notes Grid */}
        {filteredNotes.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No notes match your filter"
            description="Create a new study note or clear your search and subject filters to see all notes."
            action={
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                Create Note
              </Button>
            }
          />
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredNotes.map((note) => {
                const subject = note.subjectId
                  ? subjectsMap[note.subjectId]
                  : null;
                const accent = subject?.color || '#3B82F6';
                const metrics = getNoteMetrics(note.content);
                return (
                  <motion.article
                    key={note.id}
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.22, ease: MOTION_EASE }}
                    className="theme-transition group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                          style={{
                            backgroundColor: `${accent}1c`,
                            color: accent,
                          }}
                        >
                          {subject ? subject.code : 'General'}
                        </span>

                        <div className="flex items-center gap-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.85 }}
                            onClick={() => togglePinNote(note.id)}
                            aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                            className={cn(
                              'rounded-lg p-1.5 transition-colors cursor-pointer',
                              note.pinned
                                ? 'bg-amber-500/12 text-amber-500'
                                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                            )}
                          >
                            <Pin
                              className={cn(
                                'h-3.5 w-3.5',
                                note.pinned && 'fill-amber-500'
                              )}
                            />
                          </motion.button>
                          <button
                            type="button"
                            onClick={() => handleCopyNote(note)}
                            aria-label={`Copy ${note.title}`}
                            title="Copy note"
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateNote(note)}
                            aria-label={`Duplicate ${note.title}`}
                            title="Duplicate note"
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <CopyPlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(note)}
                            aria-label={`Edit ${note.title}`}
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetId(note.id)}
                            aria-label={`Delete ${note.title}`}
                            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-rose-500/12 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                        {note.title}
                      </h3>

                      <p className="mt-2 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-[var(--text-secondary)]">
                        {note.content}
                      </p>

                      {note.tags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {note.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-secondary)]">
                      <span className="truncate">
                        {metrics.words} words · {metrics.minutes} min read ·{' '}
                        Updated{' '}
                        {new Date(note.updatedAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(note)}
                        className="shrink-0 font-semibold text-[var(--brand-primary)] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Note Editor Modal */}
        <Modal
          isOpen={editorOpen}
          onClose={() => setEditorOpen(false)}
          title={editingId ? 'Edit Study Note' : 'Create Study Note'}
          description="Write clear revision notes and organize them with subjects and tags."
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Note Title
                </label>
                <input
                  type="text"
                  required
                  value={formState.title}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, title: e.target.value }))
                  }
                  placeholder="e.g., Graph Shortest Path Formulas"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Subject
                </label>
                <select
                  value={formState.subjectId}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, subjectId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="">General</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.code} — {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Content
                </label>
                <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
                  {getNoteMetrics(formState.content).words} words · ~
                  {getNoteMetrics(formState.content).minutes} min read
                </span>
              </div>
              <textarea
                rows={8}
                required
                value={formState.content}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, content: e.target.value }))
                }
                placeholder="Write lecture notes, key definitions, or exam checklists..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-3 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>

            {/* Tags Input */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Tags
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={formState.tagInput}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, tagInput: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="Type tag and press Enter (e.g., midterm)"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] py-2 pr-3 pl-9 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <Button type="button" variant="secondary" onClick={handleAddTag}>
                  Add Tag
                </Button>
              </div>

              {formState.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {formState.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand-primary)]"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Remove ${tag}`}
                        className="hover:opacity-75 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.pinned}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, pinned: e.target.checked }))
                  }
                  className="h-4 w-4 rounded accent-[var(--brand-primary)]"
                />
                Pin this note to the top
              </label>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingId ? 'Save Note' : 'Create Note'}
                </Button>
              </div>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          isOpen={Boolean(deleteTargetId)}
          onClose={() => setDeleteTargetId(null)}
          onConfirm={() => {
            if (deleteTargetId) deleteNote(deleteTargetId);
            setDeleteTargetId(null);
          }}
          title="Delete study note?"
          message="This note will be permanently deleted from your workspace."
          confirmLabel="Delete Note"
        />
      </div>
    </PageTransition>
  );
}
