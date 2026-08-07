'use client';

import React, { useEffect, useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { useDailyPlanStore } from '../../store/dailyPlanStore';
import { PremiumGate } from '../../components/common/PremiumGate';
import {
  CalendarDays, Sparkles, Zap, AlertTriangle, CheckCircle,
  Clock, Brain, ChevronRight, RefreshCw, ShieldCheck,
  TrendingUp, Sun, Sunset, Moon, Loader2
} from 'lucide-react';

// ─── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good Morning', icon: Sun, color: 'text-amber-400' };
  if (h < 17) return { text: 'Good Afternoon', icon: Sun, color: 'text-orange-400' };
  if (h < 20) return { text: 'Good Evening', icon: Sunset, color: 'text-pink-400' };
  return { text: 'Good Night', icon: Moon, color: 'text-indigo-400' };
}

function getTodayLabel() {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

const timeWindowIcon = (tw: string) => {
  const t = tw?.toLowerCase() || '';
  if (t.includes('morning')) return <Sun size={14} className="text-amber-400" />;
  if (t.includes('afternoon')) return <Sun size={14} className="text-orange-400" />;
  if (t.includes('evening')) return <Sunset size={14} className="text-pink-400" />;
  return <Clock size={14} className="text-gray-400" />;
};

const burnoutConfig = {
  low: {
    label: 'Low Burnout Risk',
    icon: ShieldCheck,
    bg: 'bg-green-500/10 border-green-500/30',
    text: 'text-green-400',
    bar: 'bg-green-500',
    barWidth: 'w-1/4',
    desc: 'Your workload is healthy. Keep the momentum!',
  },
  medium: {
    label: 'Medium Burnout Risk',
    icon: AlertTriangle,
    bg: 'bg-amber-500/10 border-amber-500/30',
    text: 'text-amber-400',
    bar: 'bg-amber-500',
    barWidth: 'w-1/2',
    desc: 'Watch your energy levels. Take breaks when needed.',
  },
  high: {
    label: 'High Burnout Risk',
    icon: AlertTriangle,
    bg: 'bg-red-500/10 border-red-500/30',
    text: 'text-red-400',
    bar: 'bg-red-500',
    barWidth: 'w-full',
    desc: 'You are overloaded. Use the fallback plan today.',
  },
};

const priorityColor = (score: number) => {
  if (score >= 80) return 'text-green-400 bg-green-400/10';
  if (score >= 60) return 'text-amber-400 bg-amber-400/10';
  return 'text-gray-400 bg-gray-400/10';
};

// ─── Components ────────────────────────────────────────────────────────────────

function PlanCard({ habit, rank }: { habit: { title: string; bestTimeWindow: string; priorityScore: number; reasoning: string }; rank: number }) {
  return (
    <div className="flex gap-4 p-4 rounded-xl bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition-all group">
      {/* Rank badge */}
      <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-green-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
        {rank}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-white text-sm truncate">{habit.title}</h3>
          <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${priorityColor(habit.priorityScore)}`}>
            {habit.priorityScore}%
          </span>
        </div>

        <div className="flex items-center gap-1 mb-2">
          {timeWindowIcon(habit.bestTimeWindow)}
          <span className="text-xs text-gray-400">{habit.bestTimeWindow}</span>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">{habit.reasoning}</p>
      </div>
    </div>
  );
}

function FallbackCard({ habit }: { habit: { title: string; reducedTarget: string } }) {
  return (
    <div className="flex gap-3 p-4 rounded-xl bg-gray-900/40 border border-amber-500/20">
      <div className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
      <div>
        <p className="text-sm font-semibold text-white mb-0.5">{habit.title}</p>
        <p className="text-xs text-gray-400">{habit.reducedTarget}</p>
      </div>
    </div>
  );
}

function EmptyState({ onGenerate, isGenerating }: { onGenerate: () => void; isGenerating: boolean }) {
  const greeting = getGreeting();
  const Icon = greeting.icon;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      {/* Glow */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-violet-600/10 rounded-full blur-3xl" />
      </div>

      <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-600/20 to-green-600/20 border border-violet-500/20 flex items-center justify-center mb-6`}>
        <Icon size={36} className={greeting.color} />
      </div>

      <h2 className="text-3xl font-extrabold text-white mb-2">
        {greeting.text}! ☀️
      </h2>
      <p className="text-gray-400 mb-2 text-base">{getTodayLabel()}</p>
      <p className="text-gray-500 max-w-md mb-8 leading-relaxed text-sm">
        AsHH hasn't generated your plan yet. Let the AI analyze your pending habits and build
        the optimal schedule for today based on your energy and patterns.
      </p>

      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className="flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold text-base hover:opacity-90 disabled:opacity-60 transition-all shadow-xl shadow-violet-500/25"
      >
        {isGenerating ? (
          <><Loader2 size={20} className="animate-spin" /> AsHH is planning your day...</>
        ) : (
          <><Sparkles size={20} /> Generate My Daily Plan</>
        )}
      </button>

      <p className="text-xs text-gray-600 mt-4">Takes ~5 seconds · Powered by Gemini AI</p>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function DailyPlanPage() {
  const { plan, isLoading, isGenerating, error, fetchTodayPlan, generatePlan } = useDailyPlanStore();
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    fetchTodayPlan();
  }, [fetchTodayPlan]);

  const greeting = getGreeting();
  const GreetIcon = greeting.icon;

  // Loading state
  if (isLoading) {
    return (
      <PageContainer>
        <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-green-500/20 border border-violet-500/20 flex items-center justify-center">
            <Loader2 size={28} className="text-violet-400 animate-spin" />
          </div>
          <p className="text-gray-400 text-sm">Loading your daily plan...</p>
        </div>
      </PageContainer>
    );
  }

  // No plan yet — show empty/generate state
  if (!plan) {
    return (
      <PageContainer>
        <PremiumGate title="AI Daily Planner" description="AsHH analyzes your active habits, streak risk, and energy window to create a perfect daily schedule.">
          {error && (
            <div className="max-w-lg mx-auto mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex gap-2 items-start">
              <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <EmptyState onGenerate={generatePlan} isGenerating={isGenerating} />
        </PremiumGate>
      </PageContainer>
    );
  }

  const burnout = burnoutConfig[plan.burnoutRisk] || burnoutConfig.low;
  const BurnoutIcon = burnout.icon;
  const total = plan.difficultyBalance.easy + plan.difficultyBalance.medium + plan.difficultyBalance.hard;

  return (
    <PageContainer>
      <PremiumGate title="AI Daily Planner" description="AsHH analyzes your active habits, streak risk, and energy window to create a perfect daily schedule.">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <GreetIcon size={18} className={greeting.color} />
            <span className="text-sm text-gray-400">{greeting.text} · {getTodayLabel()}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <Brain size={28} className="text-violet-400" />
            Your AI Daily Plan
          </h1>
          <p className="text-gray-400 text-sm mt-1">AsHH built this schedule based on your pending habits and energy patterns.</p>
        </div>

        <button
          onClick={generatePlan}
          disabled={isGenerating}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-700 text-gray-300 hover:border-violet-500/50 hover:text-white transition-all text-sm font-semibold disabled:opacity-50"
        >
          {isGenerating
            ? <><Loader2 size={15} className="animate-spin" /> Regenerating...</>
            : <><RefreshCw size={15} /> Regenerate Plan</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── LEFT: Main plan ── */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* Burnout Risk Banner */}
          <div className={`rounded-2xl border p-5 ${burnout.bg}`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`flex items-center gap-2 font-semibold ${burnout.text}`}>
                <BurnoutIcon size={18} />
                {burnout.label}
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-bold ${burnout.bg} ${burnout.text} border border-current/20`}>
                {plan.burnoutRisk.toUpperCase()}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-2">
              <div className={`h-full rounded-full ${burnout.bar} ${burnout.barWidth} transition-all duration-700`} />
            </div>
            <p className="text-sm text-gray-400">{burnout.desc}</p>
          </div>

          {/* Recommended Order */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900/40 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
                  <Sparkles size={16} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">AI Recommended Order</h2>
                  <p className="text-xs text-gray-500">Sorted by priority & energy</p>
                </div>
              </div>
              <span className="text-xs text-gray-500">{plan.recommendedOrder.length} habits</span>
            </div>

            <div className="p-4 flex flex-col gap-3">
              {plan.recommendedOrder.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <CheckCircle size={32} className="text-green-400 mx-auto mb-2" />
                  All habits completed today! 🎉
                </div>
              ) : (
                plan.recommendedOrder.map((h, i) => (
                  <PlanCard key={h.habitId} habit={h} rank={i + 1} />
                ))
              )}
            </div>
          </div>

          {/* Fallback Plan Toggle */}
          {plan.fallbackPlan.length > 0 && (
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 overflow-hidden">
              <button
                onClick={() => setShowFallback(v => !v)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-amber-500/5 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                    <Zap size={16} className="text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Fallback Plan</h2>
                    <p className="text-xs text-gray-500">Lighter versions if energy is low</p>
                  </div>
                </div>
                <ChevronRight
                  size={18}
                  className={`text-gray-400 transition-transform ${showFallback ? 'rotate-90' : ''}`}
                />
              </button>

              {showFallback && (
                <div className="px-5 pb-5 flex flex-col gap-3">
                  {plan.fallbackPlan.map((h) => (
                    <FallbackCard key={h.habitId} habit={h} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT: Stats sidebar ── */}
        <div className="flex flex-col gap-5">

          {/* Difficulty Balance */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900/40 p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-green-400" />
              Difficulty Balance
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Easy', count: plan.difficultyBalance.easy, color: 'bg-green-500', text: 'text-green-400' },
                { label: 'Medium', count: plan.difficultyBalance.medium, color: 'bg-amber-500', text: 'text-amber-400' },
                { label: 'Hard', count: plan.difficultyBalance.hard, color: 'bg-red-500', text: 'text-red-400' },
              ].map(({ label, count, color, text }) => (
                <div key={label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{label}</span>
                    <span className={`font-bold ${text}`}>{count}</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${color} transition-all duration-700`}
                      style={{ width: total > 0 ? `${(count / total) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900/40 p-5">
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <CalendarDays size={16} className="text-violet-400" />
              Today's Overview
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total Habits', value: plan.recommendedOrder.length, color: 'text-violet-400' },
                { label: 'Fallbacks', value: plan.fallbackPlan.length, color: 'text-amber-400' },
                { label: 'Burnout Risk', value: plan.burnoutRisk.toUpperCase(), color: burnout.text },
                { label: 'Generated', value: 'Today', color: 'text-green-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-3 rounded-xl bg-gray-800/50 text-center">
                  <p className={`text-lg font-bold ${color}`}>{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AsHH tip */}
          <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-900/20 to-green-900/10 p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-violet-500/20 flex items-center justify-center">
                <Brain size={14} className="text-violet-400" />
              </div>
              <span className="text-xs font-bold text-violet-300">AsHH says</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed italic">
              "Tackle your hardest habit first when your energy is highest. The rest of the day flows easier after that."
            </p>
          </div>
        </div>
      </div>
      </PremiumGate>
    </PageContainer>
  );
}
