'use client';

import React, { useEffect, useState } from 'react';
import { PageContainer } from '../../components/layout/PageContainer';
import { useChallengesStore, Challenge, CreateChallengeInput } from '../../store/challengesStore';
import {
  Trophy, Zap, CheckCircle, Flame, Star, Crown, Lock,
  Play, LogOut, Loader2, Calendar, Shield, Target,
  ChevronDown, ChevronUp, AlertTriangle, Plus, Trash2, X, Sparkles
} from 'lucide-react';

// ─── Helpers ───────────────────────────────────────────────────────────────────

const difficultyConfig = {
  easy:    { label: 'Easy',    color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30',  dot: 'bg-green-400' },
  medium:  { label: 'Medium',  color: 'text-amber-400',  bg: 'bg-amber-400/10',  border: 'border-amber-400/30',  dot: 'bg-amber-400' },
  hard:    { label: 'Hard',    color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30',    dot: 'bg-red-400'   },
  extreme: { label: 'Extreme', color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/30', dot: 'bg-purple-400'},
};

const categoryColors: Record<string, string> = {
  Discipline: 'from-violet-500 to-purple-600',
  Career:     'from-blue-500 to-indigo-600',
  Health:     'from-green-500 to-emerald-600',
  Fitness:    'from-orange-500 to-red-600',
  Mindfulness:'from-teal-500 to-cyan-600',
  Study:      'from-amber-500 to-yellow-600',
  Custom:     'from-pink-500 to-rose-600',
};

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function checkedInToday(completedDays: string[]) {
  return completedDays.includes(todayStr());
}

function progressPercent(completedDays: number, total: number) {
  return Math.min(100, Math.round((completedDays / total) * 100));
}

// ─── Create Challenge Modal ───────────────────────────────────────────────────

function CreateChallengeModal({ onClose, onCreate }: { onClose: () => void; onCreate: (d: CreateChallengeInput) => Promise<void> }) {
  const [form, setForm] = useState<CreateChallengeInput>({
    title: '',
    description: '',
    emoji: '🏆',
    category: 'Discipline',
    durationDays: 30,
    xpReward: 500,
    badgeLabel: 'Challenge Master',
    badgeEmoji: '🎖️',
    difficulty: 'medium',
    rules: ['Commit daily', 'Log progress before midnight'],
  });
  const [ruleInput, setRuleInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const setField = (k: keyof CreateChallengeInput, v: any) => setForm(f => ({ ...f, [k]: v }));

  const addRule = () => {
    if (!ruleInput.trim()) return;
    setForm(f => ({ ...f, rules: [...f.rules, ruleInput.trim()] }));
    setRuleInput('');
  };

  const removeRule = (idx: number) => {
    setForm(f => ({ ...f, rules: f.rules.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.description.trim() || !form.badgeLabel.trim() || !form.durationDays) {
      setError('Title, description, badge label, and duration are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onCreate({
        ...form,
        durationDays: Number(form.durationDays),
        xpReward: form.xpReward ? Number(form.xpReward) : Number(form.durationDays) * 20,
      });
      onClose();
    } catch (e: any) {
      setError(e.message || 'Failed to create challenge.');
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
            <Trophy size={18} className="text-amber-400" /> Create Custom Challenge
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex gap-2">
              <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />{error}
            </div>
          )}

          {/* Emoji + Title */}
          <div className="flex gap-3">
            <input
              type="text" value={form.emoji} onChange={e => setField('emoji', e.target.value)}
              className="w-14 text-center text-2xl bg-gray-800 border border-gray-700 rounded-xl px-2 py-2 outline-none focus:border-amber-500/50"
              maxLength={2}
            />
            <input
              type="text" value={form.title} onChange={e => setField('title', e.target.value)}
              placeholder="Challenge Title (e.g., 30-Day Cold Shower)"
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-amber-500/50 placeholder-gray-500"
            />
          </div>

          {/* Description */}
          <textarea
            value={form.description} onChange={e => setField('description', e.target.value)}
            placeholder="Short description of what this challenge entails..."
            rows={2}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-amber-500/50 placeholder-gray-500 resize-none"
          />

          {/* Category & Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Category</label>
              <select
                value={form.category} onChange={e => setField('category', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-amber-500/50"
              >
                {['Discipline', 'Career', 'Health', 'Fitness', 'Mindfulness', 'Study', 'Custom'].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Difficulty</label>
              <select
                value={form.difficulty} onChange={e => setField('difficulty', e.target.value as any)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-amber-500/50"
              >
                {['easy', 'medium', 'hard', 'extreme'].map(d => (
                  <option key={d} value={d}>{d.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Duration & XP Reward */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Duration (Days)</label>
              <input
                type="number" value={form.durationDays} onChange={e => setField('durationDays', Number(e.target.value))}
                min={1} max={365}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-amber-500/50"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">XP Reward</label>
              <input
                type="number" value={form.xpReward} onChange={e => setField('xpReward', Number(e.target.value))}
                placeholder="500"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          {/* Badge Label & Badge Emoji */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-1">
              <label className="text-xs text-gray-400 mb-1.5 block">Badge Emoji</label>
              <input
                type="text" value={form.badgeEmoji} onChange={e => setField('badgeEmoji', e.target.value)}
                className="w-full text-center text-xl bg-gray-800 border border-gray-700 rounded-xl px-2 py-2 outline-none focus:border-amber-500/50"
                maxLength={2}
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-gray-400 mb-1.5 block">Badge Name</label>
              <input
                type="text" value={form.badgeLabel} onChange={e => setField('badgeLabel', e.target.value)}
                placeholder="e.g. Spartan Warrior"
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-amber-500/50 placeholder-gray-500"
              />
            </div>
          </div>

          {/* Rules */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Rules & Guidelines</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text" value={ruleInput} onChange={e => setRuleInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRule(); } }}
                placeholder="Add a rule..."
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-white text-xs outline-none focus:border-amber-500/50 placeholder-gray-500"
              />
              <button onClick={addRule} className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/30 transition-all">
                Add
              </button>
            </div>
            <div className="space-y-1.5">
              {form.rules.map((rule, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-gray-800/60 text-xs text-gray-300">
                  <span>• {rule}</span>
                  <button onClick={() => removeRule(idx)} className="text-gray-500 hover:text-red-400">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-800 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-700 text-gray-400 text-sm hover:border-gray-600 hover:text-white transition-all">
            Cancel
          </button>
          <button
            onClick={handleSubmit} disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {saving ? <><Loader2 size={14} className="animate-spin" /> Creating...</> : <><Sparkles size={14} /> Create Challenge</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Challenge Card ────────────────────────────────────────────────────────────

function ChallengeCard({
  challenge,
  onJoin,
  onCheckIn,
  onQuit,
  onDelete,
  joining,
  checkingIn,
}: {
  challenge: Challenge;
  onJoin: () => void;
  onCheckIn: () => void;
  onQuit: () => void;
  onDelete: () => void;
  joining: boolean;
  checkingIn: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const diff = difficultyConfig[challenge.difficulty] || difficultyConfig.medium;
  const gradColor = categoryColors[challenge.category] || 'from-violet-500 to-green-500';
  const uc = challenge.userChallenge;
  const pct = uc ? progressPercent(uc.completedDays.length, challenge.durationDays) : 0;
  const alreadyCheckedIn = uc ? checkedInToday(uc.completedDays) : false;
  const isCompleted = uc?.status === 'completed';
  const isCustom = !!challenge.createdBy;

  return (
    <div className={`relative rounded-2xl border overflow-hidden transition-all duration-300 ${
      isCompleted
        ? 'border-violet-500/40 bg-violet-500/5'
        : uc
        ? 'border-green-500/30 bg-green-500/5'
        : 'border-gray-800 bg-gray-900/60 hover:border-gray-700'
    }`}>
      {/* Top gradient bar */}
      <div className={`h-1 w-full bg-gradient-to-r ${gradColor}`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradColor} flex items-center justify-center text-3xl flex-shrink-0 shadow-lg`}>
            {challenge.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-white text-sm leading-tight flex items-center gap-1.5">
                {challenge.title}
                {isCustom && <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-mono">Custom</span>}
              </h3>
              <div className="flex items-center gap-1">
                {isCompleted && <Trophy size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />}
                {isCustom && (
                  <button onClick={onDelete} className="text-gray-600 hover:text-red-400 transition-colors p-1" title="Delete custom challenge">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${diff.color} ${diff.bg} ${diff.border}`}>
                {diff.label}
              </span>
              <span className="flex items-center gap-1 text-xs text-amber-400 font-semibold">
                <Zap size={10} /> {challenge.xpReward} XP
              </span>
              <span className="text-xs text-gray-500">
                <Calendar size={10} className="inline mr-1" />{challenge.durationDays}d
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-gray-400 leading-relaxed mb-4">{challenge.description}</p>

        {/* Badge */}
        <div className="flex items-center gap-2 p-3 rounded-xl bg-gray-800/60 border border-gray-700/50 mb-4">
          <span className="text-xl">{challenge.badgeEmoji}</span>
          <div>
            <p className="text-xs text-gray-400">Reward Badge</p>
            <p className="text-sm font-bold text-white">{challenge.badgeLabel}</p>
          </div>
        </div>

        {/* Active Progress */}
        {uc && !isCompleted && (
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-gray-400">Day {uc.completedDays.length} of {challenge.durationDays}</span>
              <span className="font-bold text-white">{pct}%</span>
            </div>
            <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${gradColor} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-600">{uc.xpEarned} XP earned</span>
              <span className="text-xs text-gray-600">{challenge.durationDays - uc.completedDays.length}d remaining</span>
            </div>
          </div>
        )}

        {/* Completed banner */}
        {isCompleted && (
          <div className="mb-4 p-3 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center gap-3">
            <Crown size={20} className="text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-white">Challenge Completed! 🎉</p>
              <p className="text-xs text-gray-400">{challenge.xpReward} XP earned · Badge unlocked</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {!uc && (
          <button
            onClick={onJoin}
            disabled={joining}
            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r ${gradColor} text-white text-sm font-bold hover:opacity-90 disabled:opacity-50 transition-all`}
          >
            {joining ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            {joining ? 'Joining...' : 'Join Challenge'}
          </button>
        )}

        {uc && !isCompleted && (
          <div className="flex gap-2">
            <button
              onClick={onCheckIn}
              disabled={checkingIn || alreadyCheckedIn}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                alreadyCheckedIn
                  ? 'bg-green-500/10 border border-green-500/30 text-green-400 cursor-default'
                  : `bg-gradient-to-r ${gradColor} text-white hover:opacity-90 disabled:opacity-50`
              }`}
            >
              {checkingIn ? (
                <Loader2 size={14} className="animate-spin" />
              ) : alreadyCheckedIn ? (
                <CheckCircle size={14} />
              ) : (
                <Flame size={14} />
              )}
              {alreadyCheckedIn ? "Today's Done ✓" : checkingIn ? 'Checking in...' : 'Check In Today'}
            </button>
            <button
              onClick={onQuit}
              className="p-2.5 rounded-xl border border-gray-700 text-gray-500 hover:text-red-400 hover:border-red-400/30 transition-all"
              title="Quit challenge"
            >
              <LogOut size={14} />
            </button>
          </div>
        )}

        {/* Rules toggle */}
        {challenge.rules.length > 0 && (
          <button
            onClick={() => setExpanded(v => !v)}
            className="mt-3 flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-400 transition-colors w-full"
          >
            <Shield size={11} />
            Rules
            {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
        )}
        {expanded && (
          <ul className="mt-2 space-y-1.5">
            {challenge.rules.map((rule, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-400">
                <span className="text-violet-400 mt-0.5 flex-shrink-0">→</span>
                {rule}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function ChallengesPage() {
  const { challenges, isLoading, error, fetchChallenges, createChallenge, deleteChallenge, joinChallenge, checkIn, quitChallenge } = useChallengesStore();
  const [showCreate, setShowCreate] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [checkingInId, setCheckingInId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed' | 'available'>('all');

  useEffect(() => { fetchChallenges(); }, [fetchChallenges]);

  const handleJoin = async (challengeId: string) => {
    setJoiningId(challengeId);
    try { await joinChallenge(challengeId); } catch { }
    setJoiningId(null);
  };

  const handleCheckIn = async (ucId: string) => {
    setCheckingInId(ucId);
    try { await checkIn(ucId); } catch { }
    setCheckingInId(null);
  };

  const activeChallenges   = challenges.filter(c => c.userChallenge?.status === 'active');
  const completedChallenges = challenges.filter(c => c.userChallenge?.status === 'completed');
  const availableChallenges = challenges.filter(c => !c.userChallenge);

  const filtered = filter === 'all'       ? challenges
                 : filter === 'active'    ? activeChallenges
                 : filter === 'completed' ? completedChallenges
                 :                          availableChallenges;

  const totalXP = challenges.reduce((sum, c) => sum + (c.userChallenge?.xpEarned || 0), 0);

  return (
    <PageContainer>
      {/* Create Modal */}
      {showCreate && (
        <CreateChallengeModal onClose={() => setShowCreate(false)} onCreate={createChallenge} />
      )}

      {/* ── Header ── */}
      <div className="relative mb-8">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-amber-500/5 rounded-full blur-3xl" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 text-sm text-gray-400">
              <Trophy size={14} className="text-amber-400" /> Premium Challenges
            </div>
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
              <Flame size={28} className="text-orange-400" /> Challenges
            </h1>
            <p className="text-gray-400 text-sm mt-1">Complete challenges or create your own custom goals. Earn XP & badges.</p>
          </div>
          <div className="flex items-center gap-3">
            {totalXP > 0 && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <Zap size={16} className="text-amber-400" />
                <span className="text-amber-400 font-bold">{totalXP} XP</span>
              </div>
            )}
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-amber-500/20"
            >
              <Plus size={16} /> Create Challenge
            </button>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Available',  value: availableChallenges.length,  icon: Target,   color: 'text-blue-400',   bg: 'bg-blue-400/10'   },
          { label: 'Active',     value: activeChallenges.length,     icon: Flame,    color: 'text-orange-400', bg: 'bg-orange-400/10' },
          { label: 'Completed',  value: completedChallenges.length,  icon: Trophy,   color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
          { label: 'Total XP',   value: totalXP,                     icon: Zap,      color: 'text-violet-400', bg: 'bg-violet-400/10' },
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
        {([
          { key: 'all',       label: `All (${challenges.length})` },
          { key: 'active',    label: `Active (${activeChallenges.length})` },
          { key: 'completed', label: `Completed (${completedChallenges.length})` },
          { key: 'available', label: `Available (${availableChallenges.length})` },
        ] as const).map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              filter === f.key
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'border-gray-800 text-gray-500 hover:border-gray-700 hover:text-gray-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex gap-2">
          <AlertTriangle size={14} className="mt-0.5 flex-shrink-0" />{error}
        </div>
      )}

      {/* ── Content ── */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="text-amber-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto mb-5">
            <Trophy size={36} className="text-amber-400" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">No {filter !== 'all' ? filter : ''} challenges</h3>
          <p className="text-gray-400 text-sm">
            {filter === 'active' ? 'Join a challenge to get started!' : 'Check the Available tab or create your own custom challenge!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(c => (
            <ChallengeCard
              key={c._id}
              challenge={c}
              onJoin={() => handleJoin(c._id)}
              onCheckIn={() => c.userChallenge && handleCheckIn(c.userChallenge._id)}
              onQuit={() => c.userChallenge && quitChallenge(c.userChallenge._id)}
              onDelete={() => deleteChallenge(c._id)}
              joining={joiningId === c._id}
              checkingIn={checkingInId === c.userChallenge?._id}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
