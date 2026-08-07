'use client';

import * as React from 'react';
import { useGamificationStore } from '../../store/gamificationStore';
import { Card, CardContent } from '../common/Card';
import { FireLoader } from '../common/FireLoader';
import { Sparkles, Brain, Clock, Zap, Target } from 'lucide-react';
import { cn } from '../../lib/utils';

export function DailyCoachingCard() {
  const { dailyCoaching, coachingLoading, fetchDailyCoaching } = useGamificationStore();

  React.useEffect(() => {
    fetchDailyCoaching();
  }, [fetchDailyCoaching]);

  if (coachingLoading) {
    return (
      <Card className="border border-[var(--accent)]/20 bg-[var(--card)] w-full">
        <CardContent className="p-6 flex flex-col items-center justify-center min-h-[300px]">
          <FireLoader size="sm" />
          <p className="text-sm text-[var(--muted)] mt-4">AsHH is analyzing your patterns...</p>
        </CardContent>
      </Card>
    );
  }

  if (!dailyCoaching || !dailyCoaching.sections) return null;

  const { yesterdayAnalysis, optimization, pattern, actionPlan } = dailyCoaching.sections;

  const sectionsList = [
    { key: 'yesterdayAnalysis', label: 'Yesterday\'s Analysis', icon: Clock, content: yesterdayAnalysis },
    { key: 'optimization',      label: 'Schedule Optimization', icon: Zap, content: optimization },
    { key: 'pattern',           label: 'Behavioral Pattern',    icon: Brain, content: pattern },
    { key: 'actionPlan',        label: 'Action Plan',           icon: Target, content: actionPlan },
  ].filter(s => s.content && s.content.trim().length > 0);

  return (
    <Card className="border border-[var(--accent)]/30 bg-[var(--card)] shadow-[0_4px_30px_rgba(34,197,94,0.1)] w-full overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--accent)]/5 rounded-full blur-3xl -mt-20 -mr-20 z-0 mix-blend-screen" />
      <CardContent className="p-6 relative z-10">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center border border-[var(--accent)]/40 shadow-sm">
            <Sparkles size={24} className="text-[var(--accent)]" />
          </div>
          <div>
            <h3 className="text-lg font-bold flex items-center gap-2 text-[var(--foreground)]">
              AsHH 2.0 Coaching
               <span className="text-[10px] bg-[var(--accent)] text-black px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Premium
              </span>
            </h3>
            <p className="text-xs text-[var(--muted)] mt-0.5">Your daily intelligent behavior guide</p>
          </div>
        </div>

        {/* Content sections grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sectionsList.map((section, idx) => {
            const Icon = section.icon;
            const isActionPlan = section.key === 'actionPlan';
            
            return (
              <div 
                key={section.key} 
                className={cn(
                  "p-4 rounded-xl border flex flex-col gap-3",
                  isActionPlan 
                    ? "bg-[var(--accent)]/5 border-[var(--accent)]/20 md:col-span-2 shadow-sm"
                    : "bg-[var(--elevated)] border-[var(--border)]"
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={cn(
                    "w-6 h-6 rounded-md flex items-center justify-center shrink-0",
                    isActionPlan ? "bg-[var(--accent)] text-black shadow-sm" : "text-[var(--muted)]"
                  )}>
                    <Icon size={14} className={isActionPlan ? "opacity-100" : "opacity-70"} />
                  </div>
                  <h4 className={cn(
                    "text-[11px] font-bold uppercase tracking-widest",
                    isActionPlan ? "text-[var(--foreground)]" : "text-[var(--muted)]"
                  )}>
                    {section.label}
                  </h4>
                </div>
                
                <p className={cn(
                  "text-sm leading-relaxed",
                  isActionPlan ? "text-[var(--foreground)] font-medium" : "text-[var(--content-secondary)]"
                )}>
                  {section.content}
                </p>
              </div>
            );
          })}
        </div>

      </CardContent>
    </Card>
  );
}
