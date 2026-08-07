'use client';

import * as React from 'react';
import { useFocusStore, FocusSession } from '../../store/focusStore';
import { useHabitsStore } from '../../store/habitsStore';
import { Play, Pause, RotateCcw, Check, X, Timer, Coffee, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

type TimerPhase = 'pomodoro' | 'short_break' | 'long_break';

const PHASE_CONFIG: Record<TimerPhase, { label: string; minutes: number; color: string; icon: React.ReactNode }> = {
  pomodoro:    { label: 'Focus Time',   minutes: 25, color: 'var(--accent)',  icon: <Zap size={16} /> },
  short_break: { label: 'Short Break',  minutes: 5,  color: '#60a5fa',        icon: <Coffee size={16} /> },
  long_break:  { label: 'Long Break',   minutes: 15, color: '#a78bfa',        icon: <Coffee size={16} /> },
};

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export const FocusTimer = () => {
  const { activeSession, startSession, completeSession, cancelSession, stats, fetchHistory } = useFocusStore();
  const { habits, fetchHabits } = useHabitsStore();

  const [phase, setPhase] = React.useState<TimerPhase>('pomodoro');
  const [timeLeft, setTimeLeft] = React.useState(PHASE_CONFIG.pomodoro.minutes * 60);
  const [isRunning, setIsRunning] = React.useState(false);
  const [selectedHabitId, setSelectedHabitId] = React.useState<string>('');
  const [pomodoroCount, setPomodoroCount] = React.useState(0);
  const [sessionStarted, setSessionStarted] = React.useState(false);
  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const totalSeconds = PHASE_CONFIG[phase].minutes * 60;

  React.useEffect(() => {
    fetchHabits();
    fetchHistory();
  }, [fetchHabits, fetchHistory]);

  // Sync timer when phase changes externally
  React.useEffect(() => {
    if (!sessionStarted) {
      setTimeLeft(PHASE_CONFIG[phase].minutes * 60);
    }
  }, [phase, sessionStarted]);

  // Countdown logic
  React.useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setIsRunning(false);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const handleTimerComplete = async () => {
    if (phase === 'pomodoro') {
      const newCount = pomodoroCount + 1;
      setPomodoroCount(newCount);
      // Send completion to backend
      if (activeSession?._id) {
        await completeSession(activeSession._id);
      }
      setSessionStarted(false);
      // Auto-select next break
      const nextPhase: TimerPhase = newCount % 4 === 0 ? 'long_break' : 'short_break';
      setPhase(nextPhase);
      setTimeLeft(PHASE_CONFIG[nextPhase].minutes * 60);
    } else {
      // Break ended, switch to focus
      setPhase('pomodoro');
      setTimeLeft(PHASE_CONFIG.pomodoro.minutes * 60);
    }
  };

  const handleStart = async () => {
    if (!sessionStarted && phase === 'pomodoro') {
      // Create backend session
      await startSession({
        duration: PHASE_CONFIG[phase].minutes,
        type: phase,
        habitId: selectedHabitId || undefined,
      });
      setSessionStarted(true);
    }
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);

  const handleReset = async () => {
    setIsRunning(false);
    if (activeSession?._id && sessionStarted) {
      await cancelSession(activeSession._id);
    }
    setSessionStarted(false);
    setTimeLeft(PHASE_CONFIG[phase].minutes * 60);
  };

  const handlePhaseChange = (newPhase: TimerPhase) => {
    if (isRunning) return; // Don't switch mid-session
    setPhase(newPhase);
    setTimeLeft(PHASE_CONFIG[newPhase].minutes * 60);
    setSessionStarted(false);
  };

  const config = PHASE_CONFIG[phase];
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const radius = 110;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-lg mx-auto">
      {/* Phase Selector */}
      <div className="flex gap-2 p-1 rounded-xl bg-[var(--elevated)] border border-[var(--border)]">
        {(Object.keys(PHASE_CONFIG) as TimerPhase[]).map(p => (
          <button
            key={p}
            onClick={() => handlePhaseChange(p)}
            disabled={isRunning}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              phase === p
                ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm border border-[var(--border)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-40"
            )}
          >
            {PHASE_CONFIG[p].icon}
            <span className="hidden sm:inline">{PHASE_CONFIG[p].label}</span>
          </button>
        ))}
      </div>

      {/* Circular Timer */}
      <div className="relative flex items-center justify-center" style={{ width: 280, height: 280 }}>
        {/* Background glow */}
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-10 transition-colors duration-500"
          style={{ backgroundColor: config.color }}
        />

        <svg width="280" height="280" className="absolute top-0 left-0 -rotate-90">
          {/* Track */}
          <circle
            cx="140" cy="140" r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth="8"
          />
          {/* Progress */}
          <circle
            cx="140" cy="140" r={radius}
            fill="none"
            stroke={config.color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.5s ease, stroke 0.4s ease' }}
          />
        </svg>

        {/* Inner content */}
        <div className="relative z-10 flex flex-col items-center gap-1">
          <div
            className="text-6xl font-bold tabular-nums tracking-tight"
            style={{ color: config.color, textShadow: `0 0 30px ${config.color}40` }}
          >
            {formatTime(timeLeft)}
          </div>
          <div className="text-sm font-medium text-[var(--muted)]">{config.label}</div>
          {pomodoroCount > 0 && (
            <div className="flex gap-1 mt-1">
              {Array.from({ length: pomodoroCount }).map((_, i) => (
                <div key={i} className="w-2 h-2 rounded-full" style={{ backgroundColor: config.color }} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleReset}
          disabled={!isRunning && timeLeft === totalSeconds}
          className="p-3 rounded-full bg-[var(--elevated)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)] disabled:opacity-30 transition-all"
          title="Reset"
        >
          <RotateCcw size={18} />
        </button>

        <button
          onClick={isRunning ? handlePause : handleStart}
          className="relative p-5 rounded-full text-black font-bold text-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            backgroundColor: config.color,
            boxShadow: `0 0 20px ${config.color}60`,
          }}
        >
          {isRunning ? <Pause size={28} /> : <Play size={28} />}
        </button>

        <button
          onClick={async () => {
            if (activeSession?._id) {
              await completeSession(activeSession._id);
              setSessionStarted(false);
            }
            handleTimerComplete();
          }}
          disabled={!sessionStarted}
          className="p-3 rounded-full bg-[var(--elevated)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--card)] disabled:opacity-30 transition-all"
          title="Mark Complete Early"
        >
          <Check size={18} />
        </button>
      </div>

      {/* Habit Selector */}
      {phase === 'pomodoro' && !sessionStarted && (
        <div className="w-full">
          <label className="block text-xs text-[var(--muted)] mb-2 font-medium uppercase tracking-wider">
            Focus on a habit (optional)
          </label>
          <select
            value={selectedHabitId}
            onChange={e => setSelectedHabitId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--elevated)] border border-[var(--border)] text-[var(--foreground)] text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
          >
            <option value="">Free focus session</option>
            {habits.map(h => (
              <option key={h._id} value={h._id}>
                {h.icon || '📌'} {h.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Stats Bar */}
      <div className="w-full grid grid-cols-2 gap-3">
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center">
          <div className="text-2xl font-bold text-[var(--accent)]">{stats.pomodorosCompleted}</div>
          <div className="text-xs text-[var(--muted)] mt-0.5">Pomodoros Done</div>
        </div>
        <div className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] text-center">
          <div className="text-2xl font-bold" style={{ color: '#60a5fa' }}>
            {Math.round(stats.totalMinutes / 60 * 10) / 10}h
          </div>
          <div className="text-xs text-[var(--muted)] mt-0.5">Total Focus Time</div>
        </div>
      </div>
    </div>
  );
};
