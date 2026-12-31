import { useCallback, useEffect, useMemo, useState } from 'react';
import { StudyContext } from './study-context';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { subjectService } from '../services/subjectService';
import { taskService } from '../services/taskService';
import { eventService } from '../services/eventService';
import { noteService } from '../services/noteService';
import { notificationService } from '../services/notificationService';
import { analyticsService } from '../services/analyticsService';
import { ToastContainer } from '../components/ui/ToastContainer';

const DEFAULT_PREFERENCES = {
  compactMode: false,
  showWeekends: true,
  startWeekOnMonday: true,
  defaultCalendarView: 'dayGridMonth',
  notifyAssignments: true,
  notifyExams: true,
  notifyStudyGoals: true,
};

const DEFAULT_PROFILE = {
  name: 'Student',
  email: '',
  university: '',
  course: 'Computer Science',
  semester: 'Fall 2026',
  gpa: '0.00',
  targetHoursPerWeek: 25,
  bio: '',
  avatarColor: '#2563EB',
};

function extractId(ref) {
  if (!ref) return '';
  if (typeof ref === 'string') return ref;
  return ref._id || ref.id || '';
}

function normalizeSubject(doc) {
  return {
    id: doc._id || doc.id,
    code: doc.code,
    name: doc.name,
    description: doc.description || '',
    instructor: doc.instructor || 'TBA',
    credits: doc.credits ?? 3,
    color: doc.color || '#3B82F6',
    syllabusCompleted: doc.syllabusCompleted ?? 0,
    studyHours: doc.studyHours ?? 0,
    nextClass: doc.nextClass || 'Schedule flexible',
  };
}

function normalizeTask(doc) {
  return {
    id: doc._id || doc.id,
    title: doc.title,
    description: doc.description || '',
    subjectId: extractId(doc.subject),
    dueDate: doc.dueDate ? new Date(doc.dueDate).toISOString().slice(0, 10) : '',
    priority: doc.priority || 'Medium',
    status: doc.status || (doc.completed ? 'completed' : 'pending'),
    progress: doc.progress ?? 0,
    completed: Boolean(doc.completed),
    completedAt: doc.completedAt || null,
  };
}

function normalizeEvent(doc) {
  return {
    id: doc._id || doc.id,
    title: doc.title,
    description: doc.description || '',
    category: doc.category || 'classes',
    eventType: doc.eventType || 'Classes',
    subjectId: extractId(doc.subject),
    start: doc.startDate || doc.start,
    end: doc.endDate || doc.end || doc.startDate,
    allDay: Boolean(doc.allDay),
    location: doc.location || '',
    color: doc.color || '#3B82F6',
  };
}

function normalizeNote(doc) {
  return {
    id: doc._id || doc.id,
    title: doc.title,
    content: doc.content || '',
    subjectId: extractId(doc.subject),
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    pinned: Boolean(doc.isPinned ?? doc.pinned),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function normalizeNotification(doc) {
  return {
    id: doc._id || doc.id,
    title: doc.title,
    description: doc.message || doc.description || '',
    category: doc.type || doc.category || 'system',
    createdAt: doc.createdAt,
    read: Boolean(doc.isRead ?? doc.read),
  };
}

export function StudyProvider({ children }) {
  const { user, isAuthenticated, setUser } = useAuth();

  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [events, setEvents] = useState([]);
  const [notes, setNotes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [weeklyStudyLogs, setWeeklyStudyLogs] = useState([]);
  const [monthlyProductivity, setMonthlyProductivity] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);
  const [globalSearch, setGlobalSearch] = useState('');

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshAnalytics = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [dash, weekly, monthly] = await Promise.all([
        analyticsService.getDashboardAnalytics(),
        analyticsService.getWeeklyAnalytics(),
        analyticsService.getMonthlyAnalytics(),
      ]);
      setDashboardSummary(dash.summary || null);
      setWeeklyStudyLogs(weekly.weekly || []);
      setMonthlyProductivity(monthly.monthly || []);
    } catch {
      // Analytics refresh failures are non-blocking
    }
  }, [isAuthenticated]);

  const refreshAll = useCallback(async () => {
    if (!isAuthenticated) {
      setSubjects([]);
      setAssignments([]);
      setEvents([]);
      setNotes([]);
      setNotifications([]);
      setWeeklyStudyLogs([]);
      setMonthlyProductivity([]);
      setDashboardSummary(null);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [
        subjectsRes,
        tasksRes,
        eventsRes,
        notesRes,
        notifsRes,
        dashRes,
        weeklyRes,
        monthlyRes,
      ] = await Promise.all([
        subjectService.getSubjects(),
        taskService.getTasks(),
        eventService.getEvents(),
        noteService.getNotes(),
        notificationService.getNotifications(),
        analyticsService.getDashboardAnalytics(),
        analyticsService.getWeeklyAnalytics(),
        analyticsService.getMonthlyAnalytics(),
      ]);

      setSubjects((subjectsRes.subjects || []).map(normalizeSubject));
      setAssignments((tasksRes.tasks || []).map(normalizeTask));
      setEvents((eventsRes.events || []).map(normalizeEvent));
      setNotes((notesRes.notes || []).map(normalizeNote));
      setNotifications((notifsRes.notifications || []).map(normalizeNotification));
      setDashboardSummary(dashRes.summary || null);
      setWeeklyStudyLogs(weeklyRes.weekly || []);
      setMonthlyProductivity(monthlyRes.monthly || []);
    } catch (err) {
      setError(err.message || 'Failed to load workspace data from server');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refreshAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshAll]);

  // --- Events CRUD ---
  const addEvent = useCallback(
    async (payload) => {
      try {
        const res = await eventService.createEvent({
          title: payload.title,
          description: payload.description || '',
          category: payload.category,
          subjectId: payload.subjectId || null,
          startDate: payload.start,
          endDate: payload.end || payload.start,
          location: payload.location || '',
          allDay: Boolean(payload.allDay),
        });
        const created = normalizeEvent(res.event);
        setEvents((prev) => [created, ...prev]);
        showToast('Event added to calendar');
        refreshAnalytics();
        notificationService
          .getNotifications()
          .then((n) =>
            setNotifications((n.notifications || []).map(normalizeNotification))
          )
          .catch(() => {});
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to create event', 'error');
        throw err;
      }
    },
    [showToast, refreshAnalytics]
  );

  const updateEvent = useCallback(
    async (id, updates) => {
      try {
        const body = { ...updates };
        if (updates.start !== undefined) body.startDate = updates.start;
        if (updates.end !== undefined) body.endDate = updates.end;
        const res = await eventService.updateEvent(id, body);
        const updated = normalizeEvent(res.event);
        setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
        showToast('Event updated');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to update event', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  const deleteEvent = useCallback(
    async (id) => {
      try {
        await eventService.deleteEvent(id);
        setEvents((prev) => prev.filter((e) => e.id !== id));
        showToast('Event deleted', 'info');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to delete event', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  // --- Assignments / Tasks CRUD ---
  const addAssignment = useCallback(
    async (payload) => {
      try {
        const res = await taskService.createTask({
          title: payload.title,
          description: payload.description || '',
          subjectId: payload.subjectId || null,
          dueDate: payload.dueDate,
          priority: payload.priority || 'Medium',
          progress: Number(payload.progress) || 0,
        });
        const created = normalizeTask(res.task);
        setAssignments((prev) => [created, ...prev]);
        showToast('Task created');
        refreshAnalytics();
        notificationService
          .getNotifications()
          .then((n) =>
            setNotifications((n.notifications || []).map(normalizeNotification))
          )
          .catch(() => {});
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to create task', 'error');
        throw err;
      }
    },
    [showToast, refreshAnalytics]
  );

  const updateAssignment = useCallback(
    async (id, updates) => {
      try {
        const res = await taskService.updateTask(id, updates);
        const updated = normalizeTask(res.task);
        setAssignments((prev) => prev.map((a) => (a.id === id ? updated : a)));
        showToast('Task updated');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to update task', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  const toggleAssignmentComplete = useCallback(
    async (id) => {
      try {
        const res = await taskService.updateTaskStatus(id);
        const updated = normalizeTask(res.task);
        setAssignments((prev) => prev.map((a) => (a.id === id ? updated : a)));
        showToast(
          updated.completed ? 'Task marked complete!' : 'Task reopened',
          updated.completed ? 'success' : 'info'
        );
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to update task status', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  const deleteAssignment = useCallback(
    async (id) => {
      try {
        await taskService.deleteTask(id);
        setAssignments((prev) => prev.filter((a) => a.id !== id));
        showToast('Task removed', 'info');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to delete task', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  // --- Notes CRUD ---
  const addNote = useCallback(
    async (payload) => {
      try {
        const res = await noteService.createNote({
          title: payload.title,
          content: payload.content || '',
          subjectId: payload.subjectId || null,
          tags: payload.tags || [],
          isPinned: Boolean(payload.pinned),
        });
        const created = normalizeNote(res.note);
        setNotes((prev) => [created, ...prev]);
        showToast('Note saved');
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to create note', 'error');
        throw err;
      }
    },
    [showToast]
  );

  const updateNote = useCallback(
    async (id, updates) => {
      try {
        const res = await noteService.updateNote(id, {
          ...updates,
          isPinned:
            updates.pinned !== undefined ? updates.pinned : updates.isPinned,
        });
        const updated = normalizeNote(res.note);
        setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
        showToast('Note updated');
      } catch (err) {
        showToast(err.message || 'Failed to update note', 'error');
      }
    },
    [showToast]
  );

  const togglePinNote = useCallback(
    async (id) => {
      try {
        const res = await noteService.togglePinNote(id);
        const updated = normalizeNote(res.note);
        setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
      } catch (err) {
        showToast(err.message || 'Failed to toggle pin', 'error');
      }
    },
    [showToast]
  );

  const deleteNote = useCallback(
    async (id) => {
      try {
        await noteService.deleteNote(id);
        setNotes((prev) => prev.filter((n) => n.id !== id));
        showToast('Note deleted', 'info');
      } catch (err) {
        showToast(err.message || 'Failed to delete note', 'error');
      }
    },
    [showToast]
  );

  // --- Subjects CRUD ---
  const addSubject = useCallback(
    async (payload) => {
      try {
        const res = await subjectService.createSubject(payload);
        const created = normalizeSubject(res.subject);
        setSubjects((prev) => [...prev, created]);
        showToast('Subject added');
        refreshAnalytics();
        return created;
      } catch (err) {
        showToast(err.message || 'Failed to add subject', 'error');
        throw err;
      }
    },
    [showToast, refreshAnalytics]
  );

  const updateSubject = useCallback(
    async (id, updates) => {
      try {
        const res = await subjectService.updateSubject(id, updates);
        const updated = normalizeSubject(res.subject);
        setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
        showToast('Subject updated');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to update subject', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  const updateSubjectProgress = useCallback(
    async (id, syllabusCompleted) => {
      try {
        const res = await subjectService.updateSubjectProgress(
          id,
          syllabusCompleted
        );
        const updated = normalizeSubject(res.subject);
        setSubjects((prev) => prev.map((s) => (s.id === id ? updated : s)));
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to update progress', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  const deleteSubject = useCallback(
    async (id) => {
      try {
        await subjectService.deleteSubject(id);
        setSubjects((prev) => prev.filter((s) => s.id !== id));
        showToast('Subject deleted', 'info');
        refreshAnalytics();
      } catch (err) {
        showToast(err.message || 'Failed to delete subject', 'error');
      }
    },
    [showToast, refreshAnalytics]
  );

  // --- Notifications CRUD ---
  const markNotificationRead = useCallback(
    async (id) => {
      try {
        await notificationService.markNotificationRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
      } catch (err) {
        showToast(err.message || 'Failed to update notification', 'error');
      }
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await notificationService.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      showToast('All notifications marked as read', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to mark notifications read', 'error');
    }
  }, [showToast]);

  const deleteNotification = useCallback(
    async (id) => {
      try {
        await notificationService.deleteNotification(id);
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        showToast('Notification deleted', 'info');
      } catch (err) {
        showToast(err.message || 'Failed to delete notification', 'error');
      }
    },
    [showToast]
  );

  const clearAllNotifications = useCallback(async () => {
    try {
      await notificationService.clearAllNotifications();
      setNotifications([]);
      showToast('All notifications cleared', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to clear notifications', 'error');
    }
  }, [showToast]);

  // --- Profile & Preferences ---
  const updatePreferences = useCallback(
    async (updates) => {
      try {
        const res = await authService.updatePreferences(updates);
        if (res.user) setUser(res.user);
        showToast('Preferences saved');
      } catch (err) {
        showToast(err.message || 'Failed to save preferences', 'error');
      }
    },
    [setUser, showToast]
  );

  const updateProfile = useCallback(
    async (updates) => {
      try {
        const res = await authService.updateProfile(updates);
        if (res.user) setUser(res.user);
        showToast('Profile updated');
      } catch (err) {
        showToast(err.message || 'Failed to update profile', 'error');
      }
    },
    [setUser, showToast]
  );

  const profile = useMemo(
    () => ({ ...DEFAULT_PROFILE, ...(user || {}) }),
    [user]
  );

  const preferences = useMemo(
    () => ({ ...DEFAULT_PREFERENCES, ...(user?.preferences || {}) }),
    [user]
  );

  const value = useMemo(
    () => ({
      profile,
      preferences,
      subjects,
      assignments,
      events,
      notes,
      notifications,
      weeklyStudyLogs,
      monthlyProductivity,
      dashboardSummary,
      loading,
      error,
      refreshAll,
      globalSearch,
      setGlobalSearch,
      showToast,
      addEvent,
      updateEvent,
      deleteEvent,
      addAssignment,
      updateAssignment,
      toggleAssignmentComplete,
      deleteAssignment,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addSubject,
      updateSubject,
      updateSubjectProgress,
      deleteSubject,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearAllNotifications,
      updatePreferences,
      updateProfile,
    }),
    [
      profile,
      preferences,
      subjects,
      assignments,
      events,
      notes,
      notifications,
      weeklyStudyLogs,
      monthlyProductivity,
      dashboardSummary,
      loading,
      error,
      refreshAll,
      globalSearch,
      showToast,
      addEvent,
      updateEvent,
      deleteEvent,
      addAssignment,
      updateAssignment,
      toggleAssignmentComplete,
      deleteAssignment,
      addNote,
      updateNote,
      togglePinNote,
      deleteNote,
      addSubject,
      updateSubject,
      updateSubjectProgress,
      deleteSubject,
      markNotificationRead,
      markAllNotificationsRead,
      deleteNotification,
      clearAllNotifications,
      updatePreferences,
      updateProfile,
    ]
  );

  return (
    <StudyContext.Provider value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </StudyContext.Provider>
  );
}
