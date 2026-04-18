'use client';

import * as React from 'react';
import { Sparkles, TrendingUp, TrendingDown, Lightbulb, Target, Heart } from 'lucide-react';
import { FireLoader } from '../common/FireLoader';
import { Card, CardContent } from '../common/Card';
import { useAIStore } from '../../store/aiStore';
import api from '../../lib/api';

interface WeeklyReportSections {
  weeklyOverview: string;
  strongestHabit: string;
  weakestPattern: string;
  keyInsight: string;
  improvementSuggestion: string;
  motivationalClosing: string;
}

const sectionConfig = [
  { key: 'weeklyOverview', label: 'Weekly Overview', icon: <TrendingUp size={14} />, color: '#3B82F6' },
  { key: 'strongestHabit', label: 'Strongest Habit', icon: <Target size={14} />, color: '#10B981' },
  { key: 'weakestPattern', label: 'Weakest Pattern', icon: <TrendingDown size={14} />, color: '#F59E0B' },
  { key: 'keyInsight', label: 'Key Insight', icon: <Lightbulb size={14} />, color: '#8B5CF6' },
  { key: 'improvementSuggestion', label: 'Suggestion', icon: <Sparkles size={14} />, color: '#EC4899' },
  { key: 'motivationalClosing', label: 'Motivation', icon: <Heart size={14} />, color: '#EF4444' },
];

export function WeeklyReportCard() {
  const [sections, setSections] = React.useState<WeeklyReportSections | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function fetchReport() {
      setIsLoading(true);
      try {
        const res: any = await api.get('/ai/weekly-report');
        setSections(res.data?.sections || null);
      } catch (err: any) {
        setError(err.message || 'Failed to load weekly report');
      } finally {
        setIsLoading(false);
      }
    }
    fetchReport();
  }, []);

  if (isLoading) {
    return (
      <Card className="overflow-hidden border border-[var(--accent)]/20 bg-[var(--card)] shadow-[0_0_15px_rgba(34,197,94,0.05)]">
        <CardContent className="p-6 flex flex-col items-center justify-center min-h-[200px]">
          <FireLoader size="sm" />
          <p className="text-sm text-[var(--muted)] mt-4">Generating your weekly report...</p>
        </CardContent>
      </Card>
    );
  }

  if (error || !sections) {
    return null; // Don't show the card if there's no data
  }

  return (
    <Card className="overflow-hidden border border-[var(--accent)]/20 bg-[var(--card)] shadow-[0_0_15px_rgba(34,197,94,0.05)]">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center border border-[var(--accent)]/30">
            <Sparkles size={18} className="text-[var(--accent)]" />
          </div>
          <div>
            <h3 className="text-base font-bold flex items-center gap-2 text-[var(--foreground)]">
              Weekly AI Report
              <span className="text-[10px] bg-[var(--accent)] text-black px-1.5 py-0.5 rounded-full font-bold uppercase">
                Premium
              </span>
            </h3>
            <p className="text-xs text-[var(--muted)]">
              Powered by AsHH Intelligence
            </p>
          </div>
        </div>

        {/* Report sections */}
        <div className="space-y-3">
          {sectionConfig.map(({ key, label, icon, color }) => {
            const value = sections[key as keyof WeeklyReportSections];
            if (!value) return null;

            return (
              <div
                key={key}
                className="flex items-start gap-3 p-3 rounded-lg bg-white/50 dark:bg-gray-800/30 border border-gray-100 dark:border-gray-800"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: `${color}15`, color }}
                >
                  {icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
                    style={{ color }}
                  >
                    {label}
                  </p>
                  <p className="text-sm text-[var(--foreground)] leading-relaxed">{value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
