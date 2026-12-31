import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, CalendarPlus, FilePlus2, Plus } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { StatCard } from '../components/StatCard';
import { ScheduleCard } from '../components/ScheduleCard';
import { UpcomingEventsCard } from '../components/UpcomingEventsCard';
import { PendingAssignmentsCard } from '../components/PendingAssignmentsCard';
import { RecentNotesCard } from '../components/RecentNotesCard';
import { StudyProgressChart } from '../components/StudyProgressChart';
import { StudyTimerCard } from '../components/StudyTimerCard';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { FormField, Input, Select } from '../components/ui/FormControls';
import { useStudy } from '../hooks/useStudy';
import { PRIORITY_OPTIONS } from '../utils/constants';
import { staggerContainer, staggerItem } from '../utils/motion';

const TODAY_DATE = new Date();
const TODAY_ISO_DATE = TODAY_DATE.toISOString().slice(0, 10);

const formattedDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
}).format(TODAY_DATE);

function getTimeGreeting(date) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const TIME_GREETING = getTimeGreeting(TODAY_DATE);

function isSameLocalDay(isoString, referenceDate) {
  const d = new Date(isoString);
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    profile,
    subjects,
    events,
    assignments,
    notes,
    weeklyStudyLogs,
    dashboardSummary,
    addAssignment,
    updateAssignment,
    toggleAssignmentComplete,
    deleteAssignment,
  } = useStudy();

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState(() => ({
    title: '',
    subjectId: subjects[0]?.id || '',
    dueDate: TODAY_ISO_DATE,
    priority: 'Medium',
    progress: 0,
  }));

  const subjectsMap = useMemo(
    () => Object.fromEntries(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const { todayEvents, upcomingEvents, upcomingExams } = useMemo(() => {
    const sorted = [...events].sort(
      (a, b) => new Date(a.start) - new Date(b.start)
    );
    const today = sorted.filter((e) => isSameLocalDay(e.start, TODAY_DATE));
    const future = sorted.filter((e) => new Date(e.start) >= TODAY_DATE);
    const exams = future.filter((e) => e.category === 'exams');
    return {
      todayEvents: today,
      upcomingEvents: future,
      upcomingExams: exams,
    };
  }, [events]);

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
  }, [notes]);

  const totalWeeklyHours = useMemo(
    () => weeklyStudyLogs.reduce((sum, d) => sum + d.hours, 0),
    [weeklyStudyLogs]
  );

  const completedTasks = assignments.filter((a) => a.completed).length;
  const completionPct = assignments.length
    ? Math.round((completedTasks / assignments.length) * 100)
    : 0;

  const avgSyllabus = subjects.length
    ? Math.round(
        subjects.reduce((sum, s) => sum + s.syllabusCompleted, 0) /
          subjects.length
      )
    : 0;

  const openCreateTask = () => {
    setEditingTaskId(null);
    setTaskForm({
      title: '',
      subjectId: subjects[0]?.id || '',
      dueDate: TODAY_ISO_DATE,
      priority: 'Medium',
      progress: 0,
    });
    setTaskModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      subjectId: task.subjectId || '',
      dueDate: task.dueDate || TODAY_ISO_DATE,
      priority: task.priority || 'Medium',
      progress: task.progress ?? 0,
    });
    setTaskModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    const payload = {
      title: taskForm.title.trim(),
      subjectId: taskForm.subjectId,
      dueDate: taskForm.dueDate,
      priority: taskForm.priority,
      progress: Number(taskForm.progress) || 0,
    };
    if (editingTaskId) {
      updateAssignment(editingTaskId, payload);
    } else {
      addAssignment(payload);
    }
    setEditingTaskId(null);
    setTaskModalOpen(false);
  };

  return (
    <PageTransition>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-5"
      >
        {/* Minimalist Welcome Header & Quick Actions */}
        <motion.section
          variants={staggerItem}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {formattedDate}
            </p>
            <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
              {TIME_GREETING}, {profile.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {todayEvents.length} {todayEvents.length === 1 ? 'session' : 'sessions'} today ·{' '}
              {assignments.length - completedTasks} pending tasks ·{' '}
              <span className="font-medium text-[var(--text-primary)]">
                {totalWeeklyHours.toFixed(1)}h / {profile.targetHoursPerWeek}h
              </span>{' '}
              weekly study goal
              {dashboardSummary?.studyStreakDays > 0 && (
                <>
                  {' '}·{' '}
                  <span className="font-medium text-[#10B981]">
                    {dashboardSummary.studyStreakDays}-day streak
                  </span>
                </>
              )}
              {dashboardSummary?.overdueTasks > 0 && (
                <>
                  {' '}·{' '}
                  <span className="font-medium text-rose-500">
                    {dashboardSummary.overdueTasks} overdue
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={openCreateTask}>
              <Plus className="h-4 w-4" />
              New Task
            </Button>
            <Button variant="secondary" onClick={() => navigate('/calendar')}>
              <CalendarPlus className="h-4 w-4" />
              Event
            </Button>
            <Button variant="secondary" onClick={() => navigate('/notes')}>
              <FilePlus2 className="h-4 w-4" />
              Note
            </Button>
          </div>
        </motion.section>

        {/* Upcoming Exam Alert Strip (only shown when real exam exists) */}
        {upcomingExams.length > 0 && (
          <motion.div
            variants={staggerItem}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EF4444]/25 bg-[#EF4444]/8 px-4 py-2.5"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />
              <p className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">
                <span className="font-semibold text-[#EF4444]">
                  Upcoming Exam:
                </span>{' '}
                {upcomingExams[0].title} ·{' '}
                {new Date(upcomingExams[0].start).toLocaleDateString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                at{' '}
                {new Date(upcomingExams[0].start).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate('/calendar')}
              className="text-xs text-[#EF4444] hover:bg-[#EF4444]/10 hover:text-[#EF4444]"
            >
              View Calendar
            </Button>
          </motion.div>
        )}

        {/* KPI Summary Cards */}
        <section
          aria-label="Productivity summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Weekly Study Hours"
            numericValue={totalWeeklyHours}
            decimals={1}
            suffix="h"
            badgeText={`${Math.round((totalWeeklyHours / Math.max(profile.targetHoursPerWeek, 1)) * 100)}% goal`}
            subtitle={`Weekly target: ${profile.targetHoursPerWeek}h`}
            color="#3B82F6"
            icon="clock"
          />
          <StatCard
            label="Task Completion"
            numericValue={completionPct}
            suffix="%"
            badgeText={`${completedTasks}/${assignments.length}`}
            subtitle={`${assignments.length - completedTasks} tasks remaining`}
            color="#06B6D4"
            icon="check"
          />
          <StatCard
            label="Active Subjects"
            numericValue={subjects.length}
            badgeText={`${avgSyllabus}% avg`}
            subtitle="Average syllabus completed"
            color="#10B981"
            icon="book"
          />
          <StatCard
            label="Upcoming Exams"
            numericValue={upcomingExams.length}
            badgeText={upcomingExams.length > 0 ? 'Scheduled' : 'None'}
            subtitle={
              upcomingExams[0]
                ? `Next: ${upcomingExams[0].title}`
                : 'No upcoming exams'
            }
            color="#EF4444"
            icon="exam"
          />
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <ScheduleCard events={todayEvents} subjectsMap={subjectsMap} />
            <PendingAssignmentsCard
              assignments={assignments}
              subjectsMap={subjectsMap}
              onToggleComplete={toggleAssignmentComplete}
              onEdit={openEditTask}
              onDelete={deleteAssignment}
              onAddClick={openCreateTask}
            />
          </div>

          <div className="space-y-5 lg:col-span-5">
            <StudyTimerCard />
            <UpcomingEventsCard
              events={upcomingEvents}
              subjectsMap={subjectsMap}
            />
            <StudyProgressChart data={weeklyStudyLogs} />
            <RecentNotesCard notes={sortedNotes} subjectsMap={subjectsMap} />
          </div>
        </div>

        {/* Quick Add Assignment Modal */}
        <Modal
          isOpen={taskModalOpen}
          onClose={() => setTaskModalOpen(false)}
          title={editingTaskId ? 'Edit Assignment' : 'Add Assignment or Task'}
          description="Track deadlines, priority, and completion progress."
        >
          <form onSubmit={handleSaveTask} className="space-y-4">
            <FormField label="Title" htmlFor="dash-task-title">
              <Input
                id="dash-task-title"
                type="text"
                required
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., Operating Systems Lab 4 Report"
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Subject" htmlFor="dash-task-subject">
                <Select
                  id="dash-task-subject"
                  value={taskForm.subjectId}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      subjectId: e.target.value,
                    }))
                  }
                >
                  <option value="">General</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.code} — {sub.name}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Due Date" htmlFor="dash-task-due">
                <Input
                  id="dash-task-due"
                  type="date"
                  required
                  value={taskForm.dueDate}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      dueDate: e.target.value,
                    }))
                  }
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Priority" htmlFor="dash-task-priority">
                <Select
                  id="dash-task-priority"
                  value={taskForm.priority}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      priority: e.target.value,
                    }))
                  }
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField
                label={`Initial Progress (${taskForm.progress}%)`}
                htmlFor="dash-task-progress"
              >
                <input
                  id="dash-task-progress"
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={taskForm.progress}
                  onChange={(e) =>
                    setTaskForm((prev) => ({
                      ...prev,
                      progress: Number(e.target.value),
                    }))
                  }
                  className="mt-2.5 w-full accent-[var(--brand-primary)]"
                />
              </FormField>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                onClick={() => setTaskModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                {editingTaskId ? 'Save Changes' : 'Create Task'}
              </Button>
            </div>
          </form>
        </Modal>
      </motion.div>
    </PageTransition>
  );
}
