'use client';

import * as React from 'react';
import { Calendar, Sparkles, AlertCircle, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '../common/Card';
import { FireLoader } from '../common/FireLoader';
import api from '../../lib/api';

interface HabitItem {
  habitId: {
    _id: string;
    title: string;
    icon: string;
    color: string;
    difficulty: string;
  };
  title: string;
  bestTimeWindow?: string;
  priorityScore?: number;
  reasoning?: string;
  reducedTarget?: string;
}

interface DailyPlan {
  _id: string;
  date: string;
  burnoutRisk: 'low' | 'medium' | 'high';
  difficultyBalance: { easy: number; medium: number; hard: number };
  recommendedOrder: HabitItem[];
  fallbackPlan: HabitItem[];
}

export function DailyPlannerCard() {
  const [plan, setPlan] = React.useState<DailyPlan | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isGenerating, setIsGenerating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showFallback, setShowFallback] = React.useState(false);

  const fetchPlan = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/ai/daily-plan/today');
      setPlan(data.data || null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch plan');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchPlan();
  }, []);

  const generatePlan = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      const { data } = await api.post('/ai/generate-daily-plan');
      if (data.data) {
        setPlan(data.data);
      } else {
        // null means no pending habits
        setPlan(null);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate plan');
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-[var(--card)] border border-[var(--border)] relative overflow-hidden">
        <CardContent className="p-6 flex flex-col items-center justify-center min-h-[250px]">
          <FireLoader size="md" text="Loading AI Schedule..." />
        </CardContent>
      </Card>
    );
  }

  if (!plan) {
    return (
      <Card className="bg-[var(--card)] border border-[var(--border)] relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <CardContent className="p-6 relative z-10 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-[var(--elevated)] border border-[var(--accent)]/30 flex items-center justify-center mb-4 text-[var(--accent)] shadow-[0_0_15px_rgba(34,197,94,0.1)]">
            <Sparkles size={24} />
          </div>
          <h3 className="text-lg font-bold text-[var(--foreground)] mb-2">AI Daily Planner</h3>
          <p className="text-sm text-[var(--muted)] max-w-[250px] mb-6">
            Let AsHH organize your day based on your energy levels and past performance.
          </p>
          <button 
            onClick={generatePlan}
            disabled={isGenerating}
            className="px-6 py-2.5 bg-[var(--accent)] text-black font-bold text-sm rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 disabled:opacity-50 flex items-center gap-2"
          >
            {isGenerating ? <FireLoader size="sm" /> : <Calendar size={16} />}
            {isGenerating ? 'Analyzing...' : 'Generate Today\'s Plan'}
          </button>
          {error && <p className="text-xs text-red-500 mt-4">{error}</p>}
        </CardContent>
      </Card>
    );
  }

  const items = showFallback ? plan.fallbackPlan : plan.recommendedOrder;
  const isHighRisk = plan.burnoutRisk === 'high';

  return (
    <Card className="bg-[var(--card)] border border-[var(--border)] relative overflow-hidden">
      <CardContent className="p-0">
        {/* Header Ribbon */}
        <div className="p-5 border-b border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 bg-[var(--accent)]/10 blur-3xl rounded-full transform translate-x-1/2 -translate-y-1/2" />
          
          <div>
            <h3 className="text-[var(--foreground)] font-bold flex items-center gap-2 z-10 relative text-lg">
              <Sparkles size={18} className="text-[var(--accent)]" /> 
              AsHH Schedule
            </h3>
            <div className="flex items-center gap-3 mt-1 text-xs text-[var(--muted)] z-10 relative font-medium">
              <span className="flex items-center gap-1">
                <ShieldAlert size={12} className={isHighRisk ? 'text-red-400' : plan.burnoutRisk === 'medium' ? 'text-amber-400' : 'text-[var(--accent)]'} />
                {plan.burnoutRisk.toUpperCase()} BURNOUT RISK
              </span>
              <span>•</span>
              <span>{plan.difficultyBalance.hard} Hard / {plan.difficultyBalance.medium} Med / {plan.difficultyBalance.easy} Easy</span>
            </div>
          </div>

          <div className="z-10 relative self-start sm:self-auto">
            <button
              onClick={() => setShowFallback(!showFallback)}
              className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] flex items-center gap-2 text-[var(--muted)] hover:text-[var(--foreground)] hover:bg-[var(--elevated)] transition-all font-medium"
            >
              <AlertCircle size={14} className={showFallback ? 'text-[var(--accent)]' : ''} />
              {showFallback ? 'View Standard Plan' : 'View Fallback Plan'}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="p-5 flex flex-col gap-3">
          {items.map((item, idx) => {
            const hInfo = item.habitId || {} as any;
            const icon = hInfo.icon || '📌';
            const color = hInfo.color || 'var(--accent)';
            const priority = item.priorityScore || 50;
            const isHot = priority >= 80;

            return (
              <div 
                key={idx}
                className="flex items-start gap-4 p-3 rounded-xl bg-[var(--elevated)] border border-[var(--border)] relative overflow-hidden group transition-all hover:border-[var(--accent)]/30"
              >
                {/* Glow for high priority */}
                {isHot && !showFallback && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-orange-400 to-red-500" />
                )}

                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 border border-[var(--border)] bg-[var(--card)]" style={{ color }}>
                  {icon}
                </div>

                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-[var(--foreground)] text-sm truncate">
                      {hInfo.title || item.title}
                    </h4>
                    {!showFallback && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 text-[var(--muted)] bg-[var(--card)] border border-[var(--border)]">
                        <Clock size={10} /> {item.bestTimeWindow}
                      </span>
                    )}
                  </div>

                  {showFallback ? (
                    <p className="text-xs text-[var(--muted)] flex items-start gap-1.5 mt-2">
                      <span className="text-[var(--accent)] mt-0.5"><CheckCircle2 size={12} /></span>
                      {item.reducedTarget}
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--muted)] truncate">
                      {item.reasoning}
                    </p>
                  )}
                </div>

                {!showFallback && (
                  <div className="flex flex-col items-end justify-center shrink-0 w-8">
                    <span className="text-[10px] text-[var(--muted)] font-medium mb-0.5 uppercase tracking-wider">Pri</span>
                    <span className={`text-sm font-bold ${isHot ? 'text-orange-400' : 'text-[var(--foreground)]'}`}>
                      {priority}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="text-center py-6 text-[var(--muted)] text-sm">
              All selected habits are completed for today. Great job!
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
