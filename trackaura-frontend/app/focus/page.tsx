'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { FocusTimer } from '../../components/focus/FocusTimer';
import { FocusHistory } from '../../components/focus/FocusHistory';
import { useAuthStore } from '../../store/authStore';
import { FireLoader } from '../../components/common/FireLoader';
import { Card, CardContent } from '../../components/common/Card';
import { Timer, History, Info } from 'lucide-react';

export default function FocusPage() {
  const router = useRouter();
  const { user, fetchProfile, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [activeTab, setActiveTab] = React.useState<'timer' | 'history'>('timer');

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <FireLoader size="lg" text="Loading Focus Mode..." />
      </div>
    );
  }

  return (
    <PageContainer>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center text-black shadow-lg"
              style={{ background: 'var(--accent)', boxShadow: '0 0 20px var(--accent-glow, rgba(34,197,94,0.4))' }}
            >
              <Timer size={22} />
            </span>
            Focus Mode
          </h1>
          <p className="text-[var(--muted)] mt-1">
            Deep work sessions with the Pomodoro technique — 25 min focus, 5 min rest.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Timer Card */}
        <Card className="lg:col-span-2 bg-[var(--card)] border border-[var(--border)]">
          <CardContent className="p-4 sm:p-8">
            {/* Tab switcher */}
            <div className="flex gap-2 mb-8 border-b border-[var(--border)] pb-4">
              <button
                onClick={() => setActiveTab('timer')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'timer'
                    ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                <Timer size={16} />
                Timer
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'history'
                    ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                }`}
              >
                <History size={16} />
                History
              </button>
            </div>

            {activeTab === 'timer' ? (
              <FocusTimer />
            ) : (
              <FocusHistory />
            )}
          </CardContent>
        </Card>

        {/* Tips & Info Panel */}
        <div className="flex flex-col gap-4">
          {/* Technique Guide */}
          <Card className="bg-[var(--card)] border border-[var(--border)]">
            <CardContent className="p-5">
              <h3 className="font-semibold text-[var(--foreground)] flex items-center gap-2 mb-4">
                <Info size={16} className="text-[var(--accent)]" />
                Pomodoro Technique
              </h3>
              <ol className="flex flex-col gap-3">
                {[
                  { step: '1', label: 'Focus for 25 min', desc: 'Work on a single task without distractions', color: 'var(--accent)' },
                  { step: '2', label: 'Short break (5 min)', desc: 'Step away, stretch, hydrate', color: '#60a5fa' },
                  { step: '3', label: 'Repeat 4 times', desc: 'Each cycle is one "Pomodoro"', color: '#f59e0b' },
                  { step: '4', label: 'Long break (15 min)', desc: 'After 4 Pomodoros, take a longer rest', color: '#a78bfa' },
                ].map(item => (
                  <li key={item.step} className="flex items-start gap-3">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-black flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: item.color }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-[var(--foreground)]">{item.label}</div>
                      <div className="text-xs text-[var(--muted)]">{item.desc}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Focus Tips */}
          <Card className="bg-[var(--elevated)] border border-[var(--border)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--accent)]/10 rounded-full blur-2xl -mt-8 -mr-8" />
            <CardContent className="p-5 relative z-10">
              <h3 className="font-semibold text-[var(--foreground)] mb-3">💡 Focus Tips</h3>
              <ul className="flex flex-col gap-2 text-sm text-[var(--muted)]">
                <li>• Put your phone on Do Not Disturb</li>
                <li>• Close unnecessary browser tabs</li>
                <li>• Keep water nearby</li>
                <li>• Set a clear goal before each session</li>
                <li>• Honor the break — fully disconnect</li>
              </ul>
            </CardContent>
          </Card>

          {/* XP Reward Info */}
          <Card className="bg-[var(--card)] border border-[var(--accent)]/20">
            <CardContent className="p-5">
              <h3 className="font-semibold text-[var(--foreground)] mb-1 flex items-center gap-2">
                ⚡ XP Rewards
              </h3>
              <p className="text-xs text-[var(--muted)] mb-3">Earn XP for completing Pomodoros</p>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">25 min Pomodoro</span>
                  <span className="font-semibold text-[var(--accent)]">+5 XP</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">50 min session</span>
                  <span className="font-semibold text-[var(--accent)]">+10 XP</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[var(--muted)]">Daily 4× completions</span>
                  <span className="font-semibold" style={{ color: '#f59e0b' }}>+20 XP bonus</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
