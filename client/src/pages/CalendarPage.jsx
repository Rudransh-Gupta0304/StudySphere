import { useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { motion } from 'motion/react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { Button } from '../components/ui/Button';
import { Tabs } from '../components/ui/Tabs';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useStudy } from '../hooks/useStudy';
import { CATEGORY_LIST, EVENT_CATEGORIES } from '../utils/constants';
import { cn } from '../utils/cn';

const VIEW_OPTIONS = [
  { id: 'dayGridMonth', label: 'Month' },
  { id: 'timeGridWeek', label: 'Week' },
  { id: 'timeGridDay', label: 'Day' },
];

function toInputDateTime(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function createEmptyEventForm(startISO) {
  const start = startISO ? new Date(startISO) : new Date();
  if (!startISO) {
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() + 1);
  }
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  return {
    title: '',
    category: 'classes',
    subjectId: '',
    start: toInputDateTime(start.toISOString()),
    end: toInputDateTime(end.toISOString()),
    allDay: false,
    location: '',
    description: '',
  };
}

export function CalendarPage() {
  const calendarRef = useRef(null);
  const {
    events,
    subjects,
    preferences,
    addEvent,
    updateEvent,
    deleteEvent,
  } = useStudy();

  const [activeView, setActiveView] = useState(
    preferences.defaultCalendarView || 'dayGridMonth'
  );
  const [calendarTitle, setCalendarTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState(() => createEmptyEventForm());

  const [detailEvent, setDetailEvent] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const subjectsMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events
      .filter((evt) => {
        if (selectedCategory !== 'all' && evt.category !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        return (
          evt.title.toLowerCase().includes(q) ||
          (evt.location || '').toLowerCase().includes(q) ||
          (evt.description || '').toLowerCase().includes(q)
        );
      })
      .map((evt) => {
        const cat = EVENT_CATEGORIES[evt.category] || EVENT_CATEGORIES.classes;
        return {
          id: evt.id,
          title: evt.title,
          start: evt.start,
          end: evt.end,
          allDay: Boolean(evt.allDay),
          backgroundColor: cat.color,
          borderColor: cat.color,
          textColor: '#ffffff',
          extendedProps: { ...evt },
        };
      });
  }, [events, selectedCategory, searchQuery]);

  const getApi = () => calendarRef.current?.getApi();

  const handleChangeView = (viewId) => {
    setActiveView(viewId);
    getApi()?.changeView(viewId);
  };

  const handleNav = (action) => {
    const api = getApi();
    if (!api) return;
    if (action === 'prev') api.prev();
    if (action === 'next') api.next();
    if (action === 'today') api.today();
  };

  const openCreateModal = (startStr) => {
    setEditingId(null);
    setFormState(createEmptyEventForm(startStr));
    setFormModalOpen(true);
  };

  const openEditModal = (evt) => {
    setDetailEvent(null);
    setEditingId(evt.id);
    setFormState({
      title: evt.title || '',
      category: evt.category || 'classes',
      subjectId: evt.subjectId || '',
      start: toInputDateTime(evt.start),
      end: toInputDateTime(evt.end || evt.start),
      allDay: Boolean(evt.allDay),
      location: evt.location || '',
      description: evt.description || '',
    });
    setFormModalOpen(true);
  };

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.start) return;

    const payload = {
      title: formState.title.trim(),
      category: formState.category,
      subjectId: formState.subjectId,
      start: `${formState.start}:00`,
      end: formState.end ? `${formState.end}:00` : `${formState.start}:00`,
      allDay: Boolean(formState.allDay),
      location: formState.location.trim(),
      description: formState.description.trim(),
    };

    if (editingId) {
      updateEvent(editingId, payload);
    } else {
      addEvent(payload);
    }
    setFormModalOpen(false);
  };

  const handleEventDropOrResize = (info) => {
    const { event } = info;
    updateEvent(event.id, {
      start: event.startStr,
      end: event.endStr || event.startStr,
    });
  };

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Calendar"
          subtitle="Manage classes, assignments, exams, and study blocks. Click any date or drag events to reschedule."
          action={
            <Button onClick={() => openCreateModal()}>
              <Plus className="h-4 w-4" />
              New Event
            </Button>
          }
        />

        {/* Category Filters & Controls */}
        <div className="theme-transition flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]">
          {/* Top toolbar row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleNav('prev')}
                  aria-label="Previous period"
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('today')}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface)] cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('next')}
                  aria-label="Next period"
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <h2 className="ml-1 text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
                {calendarTitle || 'Schedule'}
              </h2>
            </div>

            {/* Animated View Switcher */}
            <Tabs
              options={VIEW_OPTIONS}
              value={activeView}
              onChange={handleChangeView}
              layoutId="calendarViewPill"
            />
          </div>

          {/* Category filter chips + search */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer',
                selectedCategory === 'all'
                  ? 'bg-[var(--brand-primary)] text-white dark:text-slate-950'
                  : 'bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              All Categories ({events.length})
            </button>

            {CATEGORY_LIST.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all cursor-pointer',
                    active
                      ? 'border-transparent shadow-sm'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  )}
                  style={
                    active
                      ? { backgroundColor: cat.softBg, color: cat.color }
                      : undefined
                  }
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.label}
                </button>
              );
            })}
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter events..."
                aria-label="Filter calendar events"
                className="theme-transition h-8 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] pr-3 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* FullCalendar Surface */}
        <motion.div
          key={activeView}
          initial={{ opacity: 0.7, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="theme-transition overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-sm)]"
        >
          <div className="min-w-[640px]">
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView={activeView}
              headerToolbar={false}
              height="auto"
              nowIndicator
              editable
              selectable
              dayMaxEvents={3}
              weekends={preferences.showWeekends}
              firstDay={preferences.startWeekOnMonday ? 1 : 0}
              events={filteredEvents}
              datesSet={(arg) => setCalendarTitle(arg.view.title)}
              dateClick={(arg) => {
                const startIso = arg.dateStr.includes('T')
                  ? arg.dateStr
                  : `${arg.dateStr}T09:00:00`;
                openCreateModal(startIso);
              }}
              eventClick={(arg) => {
                const raw = events.find((e) => e.id === arg.event.id);
                if (raw) setDetailEvent(raw);
              }}
              eventDrop={handleEventDropOrResize}
              eventResize={handleEventDropOrResize}
            />
          </div>
        </motion.div>

        {/* Event Details Modal */}
        <Modal
          isOpen={Boolean(detailEvent)}
          onClose={() => setDetailEvent(null)}
          title={detailEvent?.title || 'Event Details'}
          size="sm"
        >
          {detailEvent && (() => {
            const cat =
              EVENT_CATEGORIES[detailEvent.category] ||
              EVENT_CATEGORIES.classes;
            const subject = detailEvent.subjectId
              ? subjectsMap[detailEvent.subjectId]
              : null;

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: cat.softBg, color: cat.color }}
                  >
                    {cat.label}
                  </span>
                  {subject && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        backgroundColor: `${subject.color}1e`,
                        color: subject.color,
                      }}
                    >
                      {subject.code} — {subject.name}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 rounded-xl bg-[var(--bg-surface-subtle)] p-3.5 text-sm">
                  <p className="flex items-center gap-2 text-[var(--text-primary)]">
                    <CalendarIcon className="h-4 w-4 text-[var(--brand-primary)]" />
                    {new Date(detailEvent.start).toLocaleDateString([], {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="flex items-center gap-2 text-[var(--text-secondary)]">
                    <Clock className="h-4 w-4" />
                    {new Date(detailEvent.start).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    –{' '}
                    {new Date(
                      detailEvent.end || detailEvent.start
                    ).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {detailEvent.location && (
                    <p className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <MapPin className="h-4 w-4" />
                      {detailEvent.location}
                    </p>
                  )}
                </div>

                {detailEvent.description && (
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {detailEvent.description}
                  </p>
                )}

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const id = detailEvent.id;
                      setDetailEvent(null);
                      setConfirmDeleteId(id);
                    }}
                    className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setDetailEvent(null)}
                    >
                      Close
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => openEditModal(detailEvent)}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Event
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>

        {/* Create / Edit Event Modal */}
        <Modal
          isOpen={formModalOpen}
          onClose={() => setFormModalOpen(false)}
          title={editingId ? 'Edit Event' : 'Create Calendar Event'}
          description="Schedule classes, exams, assignments, or study blocks."
        >
          <form onSubmit={handleSaveEvent} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Event Title
              </label>
              <input
                type="text"
                required
                value={formState.title}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, title: e.target.value }))
                }
                placeholder="e.g., Operating Systems Midterm Review"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Category
                </label>
                <select
                  value={formState.category}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, category: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  {CATEGORY_LIST.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Subject (optional)
                </label>
                <select
                  value={formState.subjectId}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, subjectId: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="">None / General</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.code} — {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Start Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formState.start}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, start: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  End Date &amp; Time
                </label>
                <input
                  type="datetime-local"
                  required
                  value={formState.end}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, end: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="calendar-event-allday"
                type="checkbox"
                checked={Boolean(formState.allDay)}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, allDay: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-[var(--brand-primary)]"
              />
              <label
                htmlFor="calendar-event-allday"
                className="text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
              >
                All-day event
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Location
              </label>
              <input
                type="text"
                value={formState.location}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="e.g., Library Pod 4 or Hall B-204"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Notes / Description
              </label>
              <textarea
                rows={3}
                value={formState.description}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Topics to cover, materials to bring..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                onClick={() => setFormModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingId ? 'Save Changes' : 'Add Event'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* Confirm Delete Event */}
        <ConfirmDialog
          isOpen={Boolean(confirmDeleteId)}
          onClose={() => setConfirmDeleteId(null)}
          onConfirm={() => {
            if (confirmDeleteId) deleteEvent(confirmDeleteId);
            setConfirmDeleteId(null);
          }}
          title="Delete calendar event?"
          message="This event will be permanently removed from your StudySphere schedule."
          confirmLabel="Delete Event"
        />
      </div>
    </PageTransition>
  );
}
