import { useCallback, useEffect, useState } from 'react';

export const TIMER_PRESETS = [
  { id: 'focus-25', label: '25m Focus', minutes: 25 },
  { id: 'deep-50', label: '50m Deep', minutes: 50 },
  { id: 'break-5', label: '5m Break', minutes: 5 },
];

export function useStudyTimer(defaultMinutes = 25) {
  const [durationMinutes, setDurationMinutes] = useState(defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState(defaultMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  const selectPreset = useCallback((minutes) => {
    setIsRunning(false);
    setDurationMinutes(minutes);
    setSecondsLeft(minutes * 60);
  }, []);

  const toggle = useCallback(() => {
    setIsRunning((prev) => {
      if (!prev && secondsLeft === 0) {
        setSecondsLeft(durationMinutes * 60);
      }
      return !prev;
    });
  }, [secondsLeft, durationMinutes]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setSecondsLeft(durationMinutes * 60);
  }, [durationMinutes]);

  const totalSeconds = durationMinutes * 60;
  const elapsedSeconds = totalSeconds - secondsLeft;
  const progress =
    totalSeconds > 0 ? Math.round((elapsedSeconds / totalSeconds) * 100) : 0;

  const minutesDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return {
    durationMinutes,
    secondsLeft,
    elapsedMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
    isRunning,
    progress,
    formattedTime: `${minutesDisplay}:${secondsDisplay}`,
    selectPreset,
    toggle,
    reset,
  };
}
