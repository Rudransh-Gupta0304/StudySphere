import { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';
import { Select } from './ui/FormControls';
import { TIMER_PRESETS, useStudyTimer } from '../hooks/useStudyTimer';
import { useStudy } from '../hooks/useStudy';
import { cn } from '../utils/cn';
import { staggerItem } from '../utils/motion';

export function StudyTimerCard() {
  const { subjects, addEvent } = useStudy();
  const timer = useStudyTimer(25);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [logging, setLogging] = useState(false);

  const handleLogSession = async () => {
    setLogging(true);
    try {
      const end = new Date();
      const durationMs = Math.max(timer.elapsedMinutes, 5) * 60 * 1000;
      const start = new Date(end.getTime() - durationMs);
      const subject = subjects.find((s) => s.id === selectedSubjectId);

      await addEvent({
        title: subject
          ? `${subject.code} Focus Session`
          : 'Pomodoro Study Session',
        category: 'study',
        subjectId: selectedSubjectId || '',
        start: start.toISOString(),
        end: end.toISOString(),
        location: 'StudySphere Timer',
        description: `Logged ${Math.max(timer.elapsedMinutes, 5)} minutes of focused study.`,
      });
      timer.reset();
    } finally {
      setLogging(false);
    }
  };

  return (
    <motion.section
      variants={staggerItem}
      className="theme-transition rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Focus Timer
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Log sessions directly to study analytics
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5">
          {TIMER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => timer.selectPreset(preset.minutes)}
              className={cn(
                'rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                timer.durationMinutes === preset.minutes
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <div className="text-3xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          {timer.formattedTime}
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={timer.toggle}>
            {timer.isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                Start
              </>
            )}
          </Button>
          <Button
            size="icon"
            variant="secondary"
            onClick={timer.reset}
            aria-label="Reset timer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-subtle)]">
        <div
          className="h-full rounded-full bg-[#10B981] transition-all duration-300"
          style={{ width: `${timer.progress}%` }}
        />
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select
          aria-label="Select subject for focus session"
          value={selectedSubjectId}
          onChange={(e) => setSelectedSubjectId(e.target.value)}
          className="h-8 text-xs sm:flex-1"
        >
          <option value="">General Study Session</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.code} — {sub.name}
            </option>
          ))}
        </Select>
        <Button
          size="sm"
          variant="secondary"
          disabled={logging}
          onClick={handleLogSession}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
          {logging ? 'Logging...' : 'Log Session'}
        </Button>
      </div>
    </motion.section>
  );
}
