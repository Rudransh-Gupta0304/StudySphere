import { Task } from '../models/Task.js';
import { Event } from '../models/Event.js';
import { Subject } from '../models/Subject.js';
import { Note } from '../models/Note.js';
import { asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function durationHours(startDate, endDate) {
  const diffMs = new Date(endDate).getTime() - new Date(startDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs <= 0) return 1;
  return Number((diffMs / (1000 * 60 * 60)).toFixed(2));
}

function isStudyEvent(event) {
  return event.category === 'study' || event.category === 'classes';
}

function toLocalDayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function computeStudyStreak(events, tasks, referenceDate = new Date()) {
  const activeDays = new Set();

  for (const evt of events) {
    if (isStudyEvent(evt) && evt.startDate) {
      activeDays.add(toLocalDayKey(evt.startDate));
    }
  }
  for (const task of tasks) {
    if (task.completed && task.completedAt) {
      activeDays.add(toLocalDayKey(task.completedAt));
    }
  }

  let streak = 0;
  const cursor = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  // If today has no logged activity yet, check starting from yesterday
  if (!activeDays.has(toLocalDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDays.has(toLocalDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  const weekAgo = new Date(startOfToday);
  weekAgo.setDate(weekAgo.getDate() - 6);

  const [tasks, events, subjects, notesCount] = await Promise.all([
    Task.find({ user: userId }).sort({ dueDate: 1 }),
    Event.find({ user: userId }).sort({ startDate: 1 }),
    Subject.find({ user: userId }),
    Note.countDocuments({ user: userId }),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasks.filter(
    (t) => !t.completed && t.dueDate && new Date(t.dueDate) < now
  ).length;
  const studyStreakDays = computeStudyStreak(events, tasks, now);
  const completionRate = totalTasks
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  const avgSyllabus = subjects.length
    ? Math.round(
        subjects.reduce((sum, s) => sum + (s.syllabusCompleted || 0), 0) /
          subjects.length
      )
    : 0;

  const todayEvents = events.filter(
    (e) => e.startDate >= startOfToday && e.startDate <= endOfToday
  );
  const upcomingEvents = events.filter((e) => e.startDate >= now).slice(0, 6);
  const upcomingExams = events.filter(
    (e) => e.startDate >= now && e.category === 'exams'
  );

  const weeklyEventHours = events
    .filter((e) => isStudyEvent(e) && e.startDate >= weekAgo && e.startDate <= endOfToday)
    .reduce((sum, e) => sum + durationHours(e.startDate, e.endDate), 0);

  const subjectLoggedHours = subjects.reduce(
    (sum, s) => sum + (Number(s.studyHours) || 0),
    0
  );

  const weeklyStudyHours = Number(
    (weeklyEventHours > 0 ? weeklyEventHours : subjectLoggedHours).toFixed(1)
  );

  return sendSuccess(
    res,
    {
      summary: {
        weeklyStudyHours,
        targetHoursPerWeek: req.user.targetHoursPerWeek || 25,
        totalTasks,
        completedTasks,
        pendingTasks,
        overdueTasks,
        studyStreakDays,
        completionRate,
        activeSubjects: subjects.length,
        avgSyllabus,
        notesCount,
        upcomingExamsCount: upcomingExams.length,
      },
      todayEvents,
      upcomingEvents,
      upcomingExams,
    },
    'Dashboard analytics computed'
  );
});

export const getWeeklyAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const dailyTarget = Number(
    ((req.user.targetHoursPerWeek || 28) / 7).toFixed(1)
  );

  const startRange = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 6
  );
  const endRange = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  const [events, tasks] = await Promise.all([
    Event.find({
      user: userId,
      startDate: { $gte: startRange, $lte: endRange },
    }),
    Task.find({
      user: userId,
      completed: true,
      completedAt: { $gte: startRange, $lte: endRange },
    }),
  ]);

  const weekly = [];
  for (let i = 0; i < 7; i += 1) {
    const dayDate = new Date(startRange);
    dayDate.setDate(startRange.getDate() + i);
    const nextDay = new Date(dayDate);
    nextDay.setDate(dayDate.getDate() + 1);

    const hours = events
      .filter(
        (e) =>
          isStudyEvent(e) && e.startDate >= dayDate && e.startDate < nextDay
      )
      .reduce((sum, e) => sum + durationHours(e.startDate, e.endDate), 0);

    const completedCount = tasks.filter(
      (t) => t.completedAt && t.completedAt >= dayDate && t.completedAt < nextDay
    ).length;

    weekly.push({
      day: DAY_LABELS[dayDate.getDay()],
      date: dayDate.toISOString().slice(0, 10),
      hours: Number(hours.toFixed(1)),
      target: dailyTarget,
      tasks: completedCount,
    });
  }

  return sendSuccess(res, { weekly }, 'Weekly analytics computed');
});

export const getMonthlyAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [events, tasks] = await Promise.all([
    Event.find({ user: userId, startDate: { $gte: sixMonthsAgo } }),
    Task.find({ user: userId, createdAt: { $gte: sixMonthsAgo } }),
  ]);

  const monthly = [];
  for (let i = 5; i >= 0; i -= 1) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

    const studyHours = events
      .filter(
        (e) =>
          isStudyEvent(e) &&
          e.startDate >= monthStart &&
          e.startDate < monthEnd
      )
      .reduce((sum, e) => sum + durationHours(e.startDate, e.endDate), 0);

    const monthTasks = tasks.filter(
      (t) => t.createdAt >= monthStart && t.createdAt < monthEnd
    );
    const doneTasks = monthTasks.filter((t) => t.completed).length;
    const completionRate = monthTasks.length
      ? Math.round((doneTasks / monthTasks.length) * 100)
      : 0;

    monthly.push({
      month: MONTH_LABELS[monthStart.getMonth()],
      studyHours: Number(studyHours.toFixed(1)),
      completionRate,
      tasksCompleted: doneTasks,
    });
  }

  return sendSuccess(res, { monthly }, 'Monthly analytics computed');
});

export const getSubjectAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const [subjects, tasks, events, notes] = await Promise.all([
    Subject.find({ user: userId }),
    Task.find({ user: userId }),
    Event.find({ user: userId }),
    Note.find({ user: userId }),
  ]);

  const distribution = subjects.map((sub) => {
    const subId = String(sub._id);
    const subTasks = tasks.filter((t) => String(t.subject) === subId);
    const completedTasks = subTasks.filter((t) => t.completed).length;
    const subNotes = notes.filter((n) => String(n.subject) === subId).length;

    const eventHours = events
      .filter((e) => String(e.subject) === subId && isStudyEvent(e))
      .reduce((sum, e) => sum + durationHours(e.startDate, e.endDate), 0);

    const totalHours = Number(
      (eventHours + (Number(sub.studyHours) || 0)).toFixed(1)
    );

    return {
      subjectId: sub._id,
      code: sub.code,
      name: sub.name,
      color: sub.color,
      hours: totalHours,
      syllabusCompleted: sub.syllabusCompleted || 0,
      totalTasks: subTasks.length,
      completedTasks,
      notesCount: subNotes,
    };
  });

  return sendSuccess(
    res,
    { subjects: distribution },
    'Subject analytics computed'
  );
});
