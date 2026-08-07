'use client';

import React, { useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { useHabitsStore } from '../../store/habitsStore';
import { PremiumGate } from '../../components/common/PremiumGate';
import api from '../../lib/api';
import {
  Sparkles, Lightbulb, Plus, CheckCircle, Loader2,
  Brain, Clock, Zap, Target, ArrowRight, RefreshCw,
  BookOpen, Dumbbell, Code2, Heart, Briefcase, Music,
  DollarSign, Users, X
} from 'lucide-react';

// ─── Types ─────────────────────────────────────────────────────────────────────

interface GeneratedHabit {
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  preferredTime: 'morning' | 'afternoon' | 'evening' | 'anytime';
  category: string;
  emoji: string;
  reason: string;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

const difficultyConfig = {
  easy:   { label: 'Easy',   color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30' },
  medium: { label: 'Medium', color: 'text-amber-400',  bg: 'bg-amber-400/10',  border: 'border-amber-400/30' },
  hard:   { label: 'Hard',   color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'   },
};

const timeConfig = {
  morning:   { label: 'Morning',   color: 'text-amber-400'  },
  afternoon: { label: 'Afternoon', color: 'text-orange-400' },
  evening:   { label: 'Evening',   color: 'text-pink-400'   },
  anytime:   { label: 'Anytime',   color: 'text-blue-400'   },
};

const categoryIcon: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Health:       Heart,
  Study:        BookOpen,
  Fitness:      Dumbbell,
  Mindfulness:  Brain,
  Work:         Briefcase,
  Social:       Users,
  Hobby:        Music,
  Finance:      DollarSign,
};

const goalExamples = [
  'I want to become a better software engineer',
  'I want to get fit and lose weight',
  'I want to read 20 books this year',
  'I want to build a morning routine',
  'I want to improve my mental health',
  'I want to learn a new language',
];

// ─── Habit Card ────────────────────────────────────────────────────────────────

function HabitCard({
  habit,
  added,
  adding,
  onAdd,
  onRemove,
}: {
  habit: GeneratedHabit;
  added: boolean;
  adding: boolean;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const diff = difficultyConfig[habit.difficulty] || difficultyConfig.easy;
  const time = timeConfig[habit.preferredTime] || timeConfig.anytime;
  const CatIcon = categoryIcon[habit.category] || Sparkles;

  return (
    <div className={`relative rounded-2xl border p-5 flex flex-col gap-3 transition-all duration-300 ${
      added
        ? 'border-green-500/50 bg-green-500/5'
        : 'border-gray-800 bg-gray-900/60 hover:border-gray-700'
    }`}>
      {/* Added ribbon */}
      {added && (
        <div className="absolute top-3 right-3 flex items-center gap-1 text-xs text-green-400 font-bold">
          <CheckCircle size={14} /> Added
        </div>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 pr-16">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-green-500/20 border border-violet-500/20 flex items-center justify-center text-2xl flex-shrink-0">
          {habit.emoji}
        </div>
        <div>
          <h3 className="font-bold text-white text-base">{habit.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <CatIcon size={12} className="text-gray-500" />
            <span className="text-xs text-gray-500">{habit.category}</span>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${diff.color} ${diff.bg} ${diff.border}`}>
          {diff.label}
        </span>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border border-gray-700 bg-gray-800/50 ${time.color}`}>
          <Clock size={10} className="inline mr-1" />{time.label}
        </span>
      </div>

      {/* Reason */}
      <p className="text-xs text-gray-400 leading-relaxed italic">
        💡 {habit.reason}
      </p>

      {/* Action */}
      {!added ? (
        <button
          onClick={onAdd}
          disabled={adding}
          className="mt-auto flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all"
        >
          {adding ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
          {adding ? 'Adding...' : 'Add to My Habits'}
        </button>
      ) : (
        <button
          onClick={onRemove}
          className="mt-auto flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/10 transition-all"
        >
          <X size={14} /> Remove
        </button>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function HabitGeneratorPage() {
  const { createHabit } = useHabitsStore();

  const [goal, setGoal] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedHabits, setGeneratedHabits] = useState<GeneratedHabit[]>([]);
  const [goalUsed, setGoalUsed] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Track per-habit add state
  const [addingIdx, setAddingIdx] = useState<number | null>(null);
  const [addedIdxs, setAddedIdxs] = useState<Set<number>>(new Set());
  const [removedHabitIds, setRemovedHabitIds] = useState<Record<number, string>>({}); // idx -> _id

  const [addingAll, setAddingAll] = useState(false);

  // ── Generate ──
  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setIsGenerating(true);
    setError(null);
    setGeneratedHabits([]);
    setAddedIdxs(new Set());
    setRemovedHabitIds({});
    try {
      const res: any = await api.post('/ai/generate-habits', { goal: goal.trim() });
      const habits: GeneratedHabit[] = res?.data?.habits || res?.habits || [];
      setGeneratedHabits(habits);
      setGoalUsed(goal.trim());
    } catch (e: any) {
      setError(e.message || 'Failed to generate habits. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // ── Add single ──
  const handleAdd = async (idx: number) => {
    const h = generatedHabits[idx];
    setAddingIdx(idx);
    try {
      await createHabit({
        title: h.title,
        difficulty: h.difficulty,
        preferredTime: h.preferredTime,
        emoji: h.emoji,
        targetFrequency: 'daily',
        scheduleDays: [0, 1, 2, 3, 4, 5, 6],
      });
      setAddedIdxs(prev => new Set(prev).add(idx));
    } catch (e: any) {
      setError(e.message || 'Failed to add habit.');
    } finally {
      setAddingIdx(null);
    }
  };

  // ── Remove single (just un-mark, no delete for simplicity) ──
  const handleRemove = (idx: number) => {
    setAddedIdxs(prev => {
      const next = new Set(prev);
      next.delete(idx);
      return next;
    });
  };

  // ── Add all remaining ──
  const handleAddAll = async () => {
    setAddingAll(true);
    setError(null);
    const toAdd = generatedHabits
      .map((h, i) => ({ h, i }))
      .filter(({ i }) => !addedIdxs.has(i));

    for (const { h, i } of toAdd) {
      try {
        await createHabit({
          title: h.title,
          difficulty: h.difficulty,
          preferredTime: h.preferredTime,
          emoji: h.emoji,
          targetFrequency: 'daily',
          scheduleDays: [0, 1, 2, 3, 4, 5, 6],
        });
        setAddedIdxs(prev => new Set(prev).add(i));
      } catch { /* skip failures */ }
    }
    setAddingAll(false);
  };

  const allAdded = generatedHabits.length > 0 && addedIdxs.size === generatedHabits.length;
  const someAdded = addedIdxs.size > 0;

  return (
    <PageContainer>
      <PremiumGate title="AI Habit Generator" description="Describe any goal or lifestyle change. AsHH AI will build your personalized habit stack complete with difficulty, schedule, and reasoning.">

      {/* ── Header ── */}
      <div className="relative text-center max-w-2xl mx-auto mb-10 mt-4 px-4">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-violet-600/10 rounded-full blur-3xl" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-violet-500/20 to-green-500/20 border border-violet-500/30 text-sm font-semibold text-violet-300 mb-5">
          <Lightbulb size={14} /> AI Habit Generator
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
          Tell AsHH your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-green-400">
            goal
          </span>
        </h1>
        <p className="text-gray-400 text-sm leading-relaxed">
          Type what you want to achieve. AsHH will create a personalized habit stack — 
          complete with schedule, difficulty, and reasoning.
        </p>
      </div>

      {/* ── Input ── */}
      <div className="max-w-2xl mx-auto mb-8 px-4">
        <div className="relative rounded-2xl border border-gray-700 bg-gray-900/60 focus-within:border-violet-500/50 transition-colors overflow-hidden">
          <div className="flex items-start gap-3 p-4">
            <Brain size={20} className="text-violet-400 mt-1 flex-shrink-0" />
            <textarea
              value={goal}
              onChange={e => setGoal(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
              placeholder="e.g. I want to become a better software engineer..."
              rows={3}
              className="flex-1 bg-transparent text-white placeholder-gray-500 resize-none outline-none text-sm leading-relaxed"
            />
          </div>
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-800">
            <span className="text-xs text-gray-600">{goal.length}/200 · Press Enter to generate</span>
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !goal.trim()}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {isGenerating
                ? <><Loader2 size={14} className="animate-spin" /> Generating...</>
                : <><Sparkles size={14} /> Generate Habits</>}
            </button>
          </div>
        </div>

        {/* Example goals */}
        <div className="mt-4">
          <p className="text-xs text-gray-600 mb-2">Try an example:</p>
          <div className="flex flex-wrap gap-2">
            {goalExamples.map(ex => (
              <button
                key={ex}
                onClick={() => setGoal(ex)}
                className="text-xs px-3 py-1.5 rounded-full border border-gray-800 text-gray-400 hover:border-violet-500/40 hover:text-violet-300 transition-all bg-gray-900/40"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="max-w-2xl mx-auto mb-6 px-4">
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        </div>
      )}

      {/* ── Loading shimmer ── */}
      {isGenerating && (
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-2xl border border-gray-800 bg-gray-900/40 p-5 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gray-800" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-800 rounded w-1/2" />
                  </div>
                </div>
                <div className="flex gap-2 mb-3">
                  <div className="h-6 w-16 bg-gray-800 rounded-full" />
                  <div className="h-6 w-20 bg-gray-800 rounded-full" />
                </div>
                <div className="space-y-2 mb-4">
                  <div className="h-3 bg-gray-800 rounded" />
                  <div className="h-3 bg-gray-800 rounded w-4/5" />
                </div>
                <div className="h-10 bg-gray-800 rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Results ── */}
      {!isGenerating && generatedHabits.length > 0 && (
        <div className="max-w-5xl mx-auto px-4">

          {/* Goal label + actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
                <Target size={14} className="text-green-400" />
                Goal: <span className="text-white font-semibold">&quot;{goalUsed}&quot;</span>
              </div>
              <p className="text-xs text-gray-500">
                {generatedHabits.length} habits generated · {addedIdxs.size} added to your tracker
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setGoal(goalUsed); handleGenerate(); }}
                disabled={isGenerating}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-700 text-gray-400 text-sm hover:border-gray-600 hover:text-white transition-all"
              >
                <RefreshCw size={13} /> Regenerate
              </button>

              {!allAdded && (
                <button
                  onClick={handleAddAll}
                  disabled={addingAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all"
                >
                  {addingAll
                    ? <><Loader2 size={13} className="animate-spin" /> Adding All...</>
                    : <><Zap size={13} /> Add All Habits</>}
                </button>
              )}

              {allAdded && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-semibold">
                  <CheckCircle size={14} /> All Added!
                </div>
              )}
            </div>
          </div>

          {/* Progress bar */}
          {someAdded && (
            <div className="mb-6">
              <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                <span>Added to tracker</span>
                <span>{addedIdxs.size} / {generatedHabits.length}</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-green-500 rounded-full transition-all duration-500"
                  style={{ width: `${(addedIdxs.size / generatedHabits.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Habit cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {generatedHabits.map((h, i) => (
              <HabitCard
                key={i}
                habit={h}
                added={addedIdxs.has(i)}
                adding={addingIdx === i}
                onAdd={() => handleAdd(i)}
                onRemove={() => handleRemove(i)}
              />
            ))}
          </div>

          {/* CTA when all added */}
          {allAdded && (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">All habits added! 🎉</h3>
              <p className="text-gray-400 text-sm mb-6">
                Your habit stack for <span className="text-white">&quot;{goalUsed}&quot;</span> is ready. Start tracking now!
              </p>
              <a
                href="/tracker"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold hover:opacity-90 transition-all"
              >
                Go to Tracker <ArrowRight size={16} />
              </a>
            </div>
          )}
        </div>
      )}
      </PremiumGate>
    </PageContainer>
  );
}
