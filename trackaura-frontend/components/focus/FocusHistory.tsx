'use client';

import * as React from 'react';
import { useFocusStore, FocusSession } from '../../store/focusStore';
import { Timer, Coffee, Zap, CheckCircle2 } from 'lucide-react';

const typeConfig = {
  pomodoro:    { label: 'Focus',       icon: <Zap size={14} />,    color: 'var(--accent)' },
  short_break: { label: 'Short Break', icon: <Coffee size={14} />, color: '#60a5fa' },
  long_break:  { label: 'Long Break',  icon: <Coffee size={14} />, color: '#a78bfa' },
};

function formatDuration(minutes: number): string {
  return minutes >= 60 ? `${(minutes / 60).toFixed(1)}h` : `${minutes}m`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const FocusHistory = () => {
  const { history, isLoading } = useFocusStore();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-14 rounded-lg bg-[var(--elevated)]" />
        ))}
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-[var(--muted)] gap-3">
        <Timer size={40} className="opacity-30" />
        <p className="text-sm">No sessions yet. Start your first Pomodoro!</p>
      </div>
    );
  }

  // Group by date
  const grouped: Record<string, FocusSession[]> = {};
  history.forEach(s => {
    const dateKey = new Date(s.startTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    if (!grouped[dateKey]) grouped[dateKey] = [];
    grouped[dateKey].push(s);
  });

  return (
    <div className="flex flex-col gap-6 max-h-96 overflow-y-auto custom-scrollbar pr-1">
      {Object.entries(grouped).map(([date, sessions]) => (
        <div key={date}>
          <div className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-2">{date}</div>
          <div className="flex flex-col gap-2">
            {sessions.map(session => {
              const cfg = typeConfig[session.type];
              return (
                <div
                  key={session._id}
                  className="flex items-center justify-between p-3 rounded-lg bg-[var(--elevated)] border border-[var(--border)] hover:border-[var(--accent)]/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-black"
                      style={{ backgroundColor: cfg.color, opacity: 0.9 }}
                    >
                      {cfg.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[var(--foreground)]">{cfg.label}</div>
                      <div className="text-xs text-[var(--muted)]">{formatDate(session.startTime)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold" style={{ color: cfg.color }}>
                      {formatDuration(session.duration)}
                    </span>
                    <CheckCircle2 size={16} className="text-[var(--success)]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
