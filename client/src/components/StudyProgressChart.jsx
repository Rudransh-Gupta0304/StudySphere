import { motion } from 'motion/react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../hooks/useTheme';
import { staggerItem } from '../utils/motion';

const barPalette = [
  '#3B82F6',
  '#3B82F6',
  '#06B6D4',
  '#10B981',
  '#3B82F6',
  '#A78BFA',
  '#F59E0B',
];

export function StudyProgressChart({ data }) {
  const { isDark } = useTheme();
  const totalHours = data.reduce((sum, entry) => sum + entry.hours, 0);

  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Weekly Study Focus
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Logged hours over the last 7 days
          </p>
        </div>
        <span className="text-xs font-semibold tabular-nums text-[#10B981]">
          {totalHours.toFixed(1)}h total
        </span>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 6, left: -24, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke={isDark ? '#303541' : '#e2e8f0'}
            />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#a1a1aa' : '#64748b', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: isDark ? '#a1a1aa' : '#64748b', fontSize: 11 }}
              unit="h"
            />
            <Tooltip
              cursor={{
                fill: isDark
                  ? 'rgba(255, 255, 255, 0.04)'
                  : 'rgba(15, 23, 42, 0.04)',
              }}
              contentStyle={{
                backgroundColor: isDark ? '#20242e' : '#ffffff',
                borderColor: isDark ? '#303541' : '#e2e8f0',
                borderRadius: '12px',
                fontSize: '12px',
                color: isDark ? '#f1f5f9' : '#172033',
              }}
              formatter={(value) => [`${value} hrs`, 'Study Time']}
            />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={32}>
              {data.map((entry, idx) => (
                <Cell
                  key={entry.day}
                  fill={barPalette[idx % barPalette.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
