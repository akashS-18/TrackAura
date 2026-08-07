'use client';

import React, { useEffect, useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { useGoalsStore, Goal } from '../../store/goalsStore';
import {
  Target, Plus, Brain, Trash2, CheckCircle, Pause, Play,
  TrendingUp, Calendar, Loader2, X, ChevronDown, ChevronUp,
  Sparkles, Trophy, AlertCircle, Edit3
} from 'lucide-react';

// ─── Helpers ───────────────────────────────────────────────────────────────────

const categoryEmojis: Record<string, string> = {
  Health: '❤️', Fitness: '💪', Study: '📚', Finance: '💰',
  Career: '💼', Personal: '🌟', Mindfulness: '🧘', Social: '👥',
};

const categories = Object.keys(categoryEmojis);

function progressPercent(g: Goal) {
  return Math.min(100, Math.round((g.currentValue / g.targetValue) * 100));
}

function daysLeft(deadline?: string) {
  if (!deadline) return null;
  const diff = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  return days;
}

const statusConfig = {
  active:    { label: 'Active',    color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30' },
  completed: { label: 'Completed', color: 'text-violet-400', bg: 'bg-violet-400/10', border: 'border-violet-400/30' },
  paused:    { label: 'Paused',    color: 'text-amber-400',  bg: 'bg-amber-400/10',  border: 'border-amber-400/30' },
};

// ─── Create Goal Modal ─────────────────────────────────────────────────────────

function CreateGoalModal({ onClose, onCreate }: { onClose: () => void; onCreate: (d: any) => Promise<void> }) {
  const [form, setForm] = useState({
    title: '', description: '', emoji: '🎯', category: 'Personal',
    targetValue: '', unit: '', deadline: '',
  });
  const [milestones, setMilestones] = useState<{ label: string; targetValue: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const addMilestone = () => setMilestones(m => [...m, { label: '', targetValue: '' }]);
  const removeMilestone = (i: number) => setMilestones(m => m.filter((_, idx) => idx !== i));
  const updateMilestone = (i: number, k: string, v: string) =>
    setMilestones(m => m.map((ms, idx) => idx === i ? { ...ms, [k]: v } : ms));

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.targetValue || !form.unit.trim()) {
      setError('Title, target value and unit are required.'); return;
    }
    setSaving(true); setError('');
    try {
      await onCreate({
        ...form,
        targetValue: Number(form.targetValue),
        milestones: milestones
          .filter(m => m.label && m.targetValue)
          .map(m => ({ label: m.label, targetValue: Number(m.targetValue) })),
      });
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to create goal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Target size={18} className="text-violet-400" /> New Smart Goal
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex gap-2">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />{error}
            </div>
          )}

          {/* Emoji + Title */}
          <div className="flex gap-3">
            <input
              type="text" value={form.emoji} onChange={e => set('emoji', e.target.value)}
              className="w-14 text-center text-2xl bg-gray-800 border border-gray-700 rounded-xl px-2 py-2 outline-none focus:border-violet-500/50"
              maxLength={2}
            />
            <input
              type="text" value={form.title} onChange={e => set('title', e.target.value)}
              placeholder="Goal title e.g. Lose 5 kg"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50 placeholder-gray-500"
            />
          </div>

          {/* Description */}
          <textarea
            value={form.description} onChange={e => set('description', e.target.value)}
            placeholder="Description (optional)"
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50 placeholder-gray-500 resize-none"
          />

          {/* Category */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Category</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => set('category', cat)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    form.category === cat
                      ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                      : 'border-gray-700 text-gray-400 hover:border-gray-600'
                  }`}
                >
                  {categoryEmojis[cat]} {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Target + Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Target Value</label>
              <input
                type="number" value={form.targetValue} onChange={e => set('targetValue', e.target.value)}
                placeholder="e.g. 5"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50 placeholder-gray-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Unit</label>
              <input
                type="text" value={form.unit} onChange={e => set('unit', e.target.value)}
                placeholder="e.g. kg, books, problems"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50 placeholder-gray-500"
              />
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Deadline (optional)</label>
            <input
              type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50"
            />
          </div>

          {/* Milestones */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-gray-400">Milestones (optional)</label>
              <button onClick={addMilestone} className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1">
                <Plus size={12} /> Add
              </button>
            </div>
            {milestones.map((m, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  value={m.label} onChange={e => updateMilestone(i, 'label', e.target.value)}
                  placeholder="Label e.g. Halfway"
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-violet-500/50 placeholder-gray-500"
                />
                <input
                  type="number" value={m.targetValue} onChange={e => updateMilestone(i, 'targetValue', e.target.value)}
                  placeholder="Value"
                  className="w-20 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-violet-500/50 placeholder-gray-500"
                />
                <button onClick={() => removeMilestone(i)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 border-t border-gray-800 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 text-sm hover:border-gray-600 hover:text-white transition-all">
            Cancel
          </button>
          <button
            onClick={handleSubmit} disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {saving ? <><Loader2 size={14} className="animate-spin" /> Creating...</> : <><Sparkles size={14} /> Create Goal</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Update Progress Modal ─────────────────────────────────────────────────────

function UpdateProgressModal({ goal, onClose, onUpdate }: { goal: Goal; onClose: () => void; onUpdate: (v: number) => Promise<void> }) {
  const [value, setValue] = useState(String(goal.currentValue));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(Number(value));
    onClose();
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-white mb-1">{goal.emoji} {goal.title}</h3>
        <p className="text-xs text-gray-400 mb-5">Update your current progress</p>
        <div className="flex items-center gap-3 mb-5">
          <input
            type="number" value={value} onChange={e => setValue(e.target.value)}
            min={0} max={goal.targetValue}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-lg font-bold outline-none focus:border-violet-500/50 text-center"
          />
          <span className="text-gray-400 text-sm">{goal.unit}</span>
          <span className="text-gray-600 text-sm">/ {goal.targetValue}</span>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 text-sm hover:text-white transition-all">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all">
            {saving ? 'Saving...' : 'Save Progress'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Goal Card ─────────────────────────────────────────────────────────────────

function GoalCard({ goal, onUpdate, onStatus, onDelete }: {
  goal: Goal;
  onUpdate: () => void;
  onStatus: (s: Goal['status']) => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const pct = progressPercent(goal);
  const days = daysLeft(goal.deadline);
  const sc = statusConfig[goal.status];
  const achievedMilestones = goal.milestones.filter(m => m.achieved).length;

  const barColor = goal.status === 'completed'
    ? 'from-violet-500 to-purple-600'
    : goal.status === 'paused'
    ? 'from-amber-500 to-yellow-600'
    : 'from-violet-500 to-green-500';

  return (
    <div className={`rounded-2xl border bg-gray-900/60 overflow-hidden transition-all duration-300 ${
      goal.status === 'completed' ? 'border-violet-500/30' : 'border-gray-800 hover:border-gray-700'
    }`}>
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-green-500/20 border border-violet-500/20 flex items-center justify-center text-2xl flex-shrink-0">
              {goal.emoji}
            </div>
            <div>
              <h3 className="font-bold text-white text-base leading-tight">{goal.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-500">{goal.category}</span>
                {days !== null && (
                  <span className={`text-xs ${days < 7 ? 'text-red-400' : days < 30 ? 'text-amber-400' : 'text-gray-500'}`}>
                    · {days > 0 ? `${days}d left` : 'Overdue'}
                  </span>
                )}
              </div>
            </div>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border flex-shrink-0 ${sc.color} ${sc.bg} ${sc.border}`}>
            {sc.label}
          </span>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-gray-400">Progress</span>
            <span className="font-bold text-white">{goal.currentValue} / {goal.targetValue} {goal.unit}</span>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-600">{pct}% complete</span>
            {goal.milestones.length > 0 && (
              <span className="text-xs text-gray-600">{achievedMilestones}/{goal.milestones.length} milestones</span>
            )}
          </div>
        </div>

        {/* AI Prediction */}
        {goal.aiPrediction && (
          <div className="mb-4 p-3 rounded-xl bg-violet-500/5 border border-violet-500/20 flex gap-2">
            <Brain size={13} className="text-violet-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-gray-300 italic leading-relaxed">{goal.aiPrediction}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          {goal.status !== 'completed' && (
            <button
              onClick={onUpdate}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white text-xs font-bold hover:opacity-90 transition-all"
            >
              <Edit3 size={12} /> Update Progress
            </button>
          )}
          {goal.status === 'active' && (
            <button onClick={() => onStatus('paused')} className="p-2 rounded-xl border border-gray-700 text-amber-400 hover:bg-amber-400/10 transition-all" title="Pause">
              <Pause size={14} />
            </button>
          )}
          {goal.status === 'paused' && (
            <button onClick={() => onStatus('active')} className="p-2 rounded-xl border border-gray-700 text-green-400 hover:bg-green-400/10 transition-all" title="Resume">
              <Play size={14} />
            </button>
          )}
          <button onClick={() => setExpanded(v => !v)} className="p-2 rounded-xl border border-gray-700 text-gray-400 hover:text-white transition-all">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <button onClick={onDelete} className="p-2 rounded-xl border border-gray-700 text-gray-600 hover:text-red-400 hover:border-red-400/30 transition-all">
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Milestones expanded */}
      {expanded && goal.milestones.length > 0 && (
        <div className="px-5 pb-5 border-t border-gray-800 pt-4">
          <p className="text-xs font-semibold text-gray-400 mb-3">Milestones</p>
          <div className="space-y-2">
            {goal.milestones.map((m, i) => (
              <div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl ${m.achieved ? 'bg-green-500/5 border border-green-500/20' : 'bg-gray-800/50'}`}>
                <CheckCircle size={14} className={m.achieved ? 'text-green-400' : 'text-gray-700'} />
                <span className={`text-xs flex-1 ${m.achieved ? 'text-gray-300' : 'text-gray-500'}`}>{m.label}</span>
                <span className={`text-xs font-semibold ${m.achieved ? 'text-green-400' : 'text-gray-600'}`}>
                  {m.targetValue} {goal.unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function GoalsPage() {
  const { goals, isLoading, fetchGoals, createGoal, updateProgress, toggleStatus, deleteGoal } = useGoalsStore();
  const [showCreate, setShowCreate] = useState(false);
  const [updateGoal, setUpdateGoal] = useState<Goal | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'paused'>('all');

  useEffect(() => { fetchGoals(); }, [fetchGoals]);

  const filtered = goals.filter(g => filter === 'all' || g.status === filter);
  const active = goals.filter(g => g.status === 'active').length;
  const completed = goals.filter(g => g.status === 'completed').length;
  const totalProgress = goals.length > 0
    ? Math.round(goals.reduce((sum, g) => sum + progressPercent(g), 0) / goals.length)
    : 0;

  return (
    <PageContainer>
      {/* Modals */}
      {showCreate && (
        <CreateGoalModal onClose={() => setShowCreate(false)} onCreate={createGoal} />
      )}
      {updateGoal && (
        <UpdateProgressModal
          goal={updateGoal}
          onClose={() => setUpdateGoal(null)}
          onUpdate={(v) => updateProgress(updateGoal._id, v)}
        />
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1 text-sm text-gray-400">
            <Target size={14} className="text-violet-400" /> Smart Goals
          </div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <Trophy size={28} className="text-amber-400" /> Your Goals
          </h1>
          <p className="text-gray-400 text-sm mt-1">AI tracks your progress and predicts success.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-violet-500/20"
        >
          <Plus size={16} /> New Goal
        </button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Goals',   value: goals.length,    icon: Target,     color: 'text-violet-400', bg: 'bg-violet-400/10' },
          { label: 'Active',        value: active,          icon: TrendingUp, color: 'text-green-400',  bg: 'bg-green-400/10'  },
          { label: 'Completed',     value: completed,       icon: Trophy,     color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
          { label: 'Avg Progress',  value: `${totalProgress}%`, icon: Brain,  color: 'text-blue-400',   bg: 'bg-blue-400/10'   },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl border border-gray-800 bg-gray-900/40 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon size={18} className={color} />
            </div>
            <div>
              <p className={`text-xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter tabs ── */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'active', 'completed', 'paused'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-all border ${
              filter === f
                ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                : 'border-gray-800 text-gray-500 hover:border-gray-700 hover:text-gray-300'
            }`}
          >
            {f} {f === 'all' ? `(${goals.length})` : f === 'active' ? `(${active})` : f === 'completed' ? `(${completed})` : `(${goals.filter(g => g.status === 'paused').length})`}
          </button>
        ))}
      </div>

      {/* ── Content ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="text-violet-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-3xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto mb-5">
            <Target size={36} className="text-violet-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">
            {filter === 'all' ? 'No goals yet' : `No ${filter} goals`}
          </h3>
          <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
            {filter === 'all'
              ? 'Set your first goal and let AsHH AI predict your success and track progress.'
              : `You have no ${filter} goals right now.`}
          </p>
          {filter === 'all' && (
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-green-500 text-white font-bold hover:opacity-90 transition-all"
            >
              <Plus size={16} /> Create Your First Goal
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map(g => (
            <GoalCard
              key={g._id}
              goal={g}
              onUpdate={() => setUpdateGoal(g)}
              onStatus={(s) => toggleStatus(g._id, s)}
              onDelete={() => deleteGoal(g._id)}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
