import { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Flame } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { PageHeader } from '../components/PageHeader';
import { StatCard } from '../components/StatCard';
import { Button } from '../components/ui/Button';
import { DataTable } from '../components/ui/DataTable';
import { useStudy } from '../hooks/useStudy';
import { useTheme } from '../hooks/useTheme';
import { COMPLETED_COLOR } from '../utils/constants';
import { staggerContainer, staggerItem } from '../utils/motion';

export function AnalyticsPage() {
  const { isDark } = useTheme();
  const {
    subjects,
    assignments,
    weeklyStudyLogs,
    monthlyProductivity,
    dashboardSummary,
    notes,
    profile,
  } = useStudy();

  const totalWeeklyHours = useMemo(
    () => weeklyStudyLogs.reduce((sum, d) => sum + d.hours, 0),
    [weeklyStudyLogs]
  );

  const completedTasks = assignments.filter((a) => a.completed).length;
  const pendingTasks = assignments.length - completedTasks;
  const completionRate = assignments.length
    ? Math.round((completedTasks / assignments.length) * 100)
    : 0;

  const avgSyllabus = subjects.length
    ? Math.round(
        subjects.reduce((sum, s) => sum + s.syllabusCompleted, 0) /
          subjects.length
      )
    : 0;

  const subjectDistribution = useMemo(
    () =>
      subjects
        .map((s) => ({
          name: s.code,
          fullName: s.name,
          hours: Number(s.studyHours) || 0,
          color: s.color,
        }))
        .filter((s) => s.hours > 0),
    [subjects]
  );

  const assignmentBreakdown = [
    { name: 'Completed', value: completedTasks, color: COMPLETED_COLOR },
    { name: 'Pending', value: pendingTasks, color: '#F59E0B' },
  ];

  const axisColor = isDark ? '#a1a1aa' : '#64748b';
  const gridColor = isDark ? '#303541' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#20242e' : '#ffffff',
    borderColor: isDark ? '#303541' : '#e2e8f0',
    borderRadius: '12px',
    fontSize: '12px',
    color: isDark ? '#f1f5f9' : '#172033',
  };

  const daysHitTarget = weeklyStudyLogs.filter(
    (d) => d.hours >= d.target
  ).length;

  const subjectTableRows = useMemo(
    () =>
      subjects.map((sub) => {
        const subTasks = assignments.filter((a) => a.subjectId === sub.id);
        const done = subTasks.filter((a) => a.completed).length;
        const noteCount = notes.filter((n) => n.subjectId === sub.id).length;
        return {
          id: sub.id,
          code: sub.code,
          name: sub.name,
          color: sub.color,
          syllabusCompleted: sub.syllabusCompleted || 0,
          studyHours: Number(sub.studyHours) || 0,
          tasksDone: done,
          tasksTotal: subTasks.length,
          noteCount,
        };
      }),
    [subjects, assignments, notes]
  );

  const subjectColumns = [
    {
      key: 'code',
      label: 'Course',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center gap-2 font-medium">
          <span
            className="h-2.5 w-2.5 rounded-full shrink-0"
            style={{ backgroundColor: row.color }}
          />
          <span>{row.code}</span>
          <span className="text-[var(--text-secondary)] font-normal">
            {row.name}
          </span>
        </span>
      ),
    },
    {
      key: 'syllabusCompleted',
      label: 'Syllabus %',
      sortable: true,
      align: 'right',
      render: (row) => `${row.syllabusCompleted}%`,
    },
    {
      key: 'studyHours',
      label: 'Study Hours',
      sortable: true,
      align: 'right',
      render: (row) => `${row.studyHours.toFixed(1)}h`,
    },
    {
      key: 'tasksDone',
      label: 'Tasks Done',
      sortable: true,
      align: 'right',
      render: (row) => `${row.tasksDone} / ${row.tasksTotal}`,
    },
    {
      key: 'noteCount',
      label: 'Notes',
      sortable: true,
      align: 'right',
    },
  ];

  const handleExportCsv = () => {
    const header = [
      'Course Code',
      'Subject Name',
      'Syllabus %',
      'Study Hours',
      'Tasks Completed',
      'Total Tasks',
      'Notes',
    ];
    const rows = subjectTableRows.map((r) => [
      r.code,
      `"${String(r.name).replace(/"/g, '""')}"`,
      r.syllabusCompleted,
      r.studyHours,
      r.tasksDone,
      r.tasksTotal,
      r.noteCount,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `studysphere-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageTransition>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <PageHeader
          title="Progress & Analytics"
          subtitle="Visual insights into your study consistency, task completion, and subject-wise effort."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1.5 text-xs font-semibold text-[#10B981]">
                <Flame className="h-3.5 w-3.5" />
                <span>
                  {dashboardSummary?.studyStreakDays > 0
                    ? `${dashboardSummary.studyStreakDays}-Day Study Streak`
                    : `${daysHitTarget}/${weeklyStudyLogs.length || 7} Daily Targets Met`}
                </span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleExportCsv}
                disabled={subjectTableRows.length === 0}
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </Button>
            </div>
          }
        />

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Weekly Study Hours"
            numericValue={totalWeeklyHours}
            decimals={1}
            suffix="h"
            badgeText={`Goal ${profile.targetHoursPerWeek}h`}
            subtitle={`${daysHitTarget} of 7 days met daily target`}
            color="#3B82F6"
            icon="clock"
          />
          <StatCard
            label="Completion Rate"
            numericValue={completionRate}
            suffix="%"
            badgeText={`${completedTasks}/${assignments.length}`}
            subtitle={`${pendingTasks} assignments pending`}
            color={COMPLETED_COLOR}
            icon="check"
          />
          <StatCard
            label="Average Syllabus"
            numericValue={avgSyllabus}
            suffix="%"
            badgeText={`${subjects.length} courses`}
            subtitle="Across active semester"
            color="#10B981"
            icon="book"
          />
          <StatCard
            label="Consistency Score"
            numericValue={
              weeklyStudyLogs.length
                ? Math.round((daysHitTarget / weeklyStudyLogs.length) * 100)
                : 0
            }
            suffix="%"
            badgeText={`${daysHitTarget}/${weeklyStudyLogs.length || 7} days`}
            subtitle="Based on daily study goal"
            color="#A78BFA"
            icon="exam"
          />
        </div>

        {/* Row 1: Weekly Study Hours + Monthly Productivity Trends */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.section
            variants={staggerItem}
            className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
          >
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Weekly Study Hours
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Daily logged study time compared to your 4.0h target
            </p>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyStudyLogs}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisColor, fontSize: 11 }}
                    unit="h"
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="hours"
                    name="Logged Hours"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                  <Bar
                    dataKey="target"
                    name="Daily Target"
                    fill="#10B981"
                    fillOpacity={0.35}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.section>

          <motion.section
            variants={staggerItem}
            className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
          >
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Monthly Productivity Trends
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Total study hours and assignment completion rate over 6 months
            </p>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyProductivity}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="hoursFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#3B82F6"
                        stopOpacity={0.32}
                      />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#10B981"
                        stopOpacity={0.32}
                      />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={gridColor}
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisColor, fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: axisColor, fontSize: 11 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="studyHours"
                    name="Study Hours"
                    stroke="#3B82F6"
                    strokeWidth={2.2}
                    fill="url(#hoursFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="completionRate"
                    name="Completion %"
                    stroke="#10B981"
                    strokeWidth={2.2}
                    fill="url(#rateFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.section>
        </div>

        {/* Row 2: Subject-wise Distribution + Completed vs Pending Assignments */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <motion.section
            variants={staggerItem}
            className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] lg:col-span-6"
          >
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Subject-wise Study Distribution
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Hours invested across your enrolled courses
            </p>

            {subjectDistribution.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[var(--border-strong)] px-4 py-10 text-center">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  No subject study hours logged yet
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Log study hours on your subjects or schedule study sessions to
                  see your distribution here.
                </p>
              </div>
            ) : (
            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectDistribution}
                      dataKey="hours"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {subjectDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(val, _, item) => [
                        `${val} hrs`,
                        item?.payload?.fullName || 'Hours',
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {subjectDistribution.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {item.name}
                      </span>
                    </span>
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {item.hours}h
                    </span>
                  </div>
                ))}
              </div>
            </div>
            )}
          </motion.section>

          <motion.section
            variants={staggerItem}
            className="theme-transition rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] lg:col-span-6"
          >
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Completed vs Pending Assignments
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Live assignment status breakdown from your task list
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {assignmentBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-3">
              {subjects.map((sub) => (
                <div key={sub.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {sub.code} — {sub.name}
                    </span>
                    <span className="font-semibold text-[var(--text-secondary)]">
                      {sub.syllabusCompleted}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[var(--border-subtle)]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${sub.syllabusCompleted}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: sub.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        </div>

        {/* Row 3: Sortable Subject Comparison Table */}
        <motion.section
          variants={staggerItem}
          className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
        >
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Subject Performance Comparison
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Click column headers to sort by syllabus progress, study hours, tasks, or notes
            </p>
          </div>
          <DataTable
            columns={subjectColumns}
            data={subjectTableRows}
            defaultSortKey="syllabusCompleted"
            defaultSortDir="desc"
            emptyMessage="Add subjects to compare course progress and study effort."
          />
        </motion.section>
      </motion.div>
    </PageTransition>
  );
}
