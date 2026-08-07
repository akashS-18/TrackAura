'use client';

import * as React from 'react';
import { useGamificationStore } from '../../store/gamificationStore';
import { Card, CardContent } from '../common/Card';
import { FireLoader } from '../common/FireLoader';
import { AlertTriangle, Info, TrendingDown, Target, Zap } from 'lucide-react';
import { cn } from '../../lib/utils';

export function StreakIntelligenceCard() {
  const { streakIntelligence, streakLoading, fetchStreakIntelligence } = useGamificationStore();

  React.useEffect(() => {
    fetchStreakIntelligence();
  }, [fetchStreakIntelligence]);

  if (streakLoading) {
    return (
      <Card className="border border-[var(--accent)]/20 bg-[var(--card)]">
        <CardContent className="p-6 flex items-center justify-center min-h-[200px]">
          <FireLoader size="sm" />
        </CardContent>
      </Card>
    );
  }

  if (!streakIntelligence) return null;

  const { riskScore, weakDays, isWeakDayToday, prediction, currentStreak, pendingToday } = streakIntelligence;

  // Determine risk level and corresponding colors/icons
  let riskLevel = 'Low';
  let riskColor = 'text-green-500';
  let riskBg = 'bg-green-500/10';
  let riskBorder = 'border-green-500/30';
  let RiskIcon = Target;

  if (riskScore >= 70) {
    riskLevel = 'High';
    riskColor = 'text-red-500';
    riskBg = 'bg-red-500/10';
    riskBorder = 'border-red-500/30';
    RiskIcon = AlertTriangle;
  } else if (riskScore >= 40) {
    riskLevel = 'Moderate';
    riskColor = 'text-amber-500';
    riskBg = 'bg-amber-500/10';
    riskBorder = 'border-amber-500/30';
    RiskIcon = TrendingDown;
  }

  return (
    <Card className="border border-[var(--accent)]/20 shadow-[0_4px_20px_rgba(0,0,0,0.1)] overflow-hidden relative group">
      {/* Subtle Background Glow based on Risk */}
      <div 
        className={cn(
          "absolute -right-20 -top-20 w-40 h-40 blur-3xl opacity-20 rounded-full transition-colors duration-1000 z-0",
          riskScore >= 70 ? 'bg-red-500' : riskScore >= 40 ? 'bg-amber-500' : 'bg-green-500'
        )} 
      />

      <CardContent className="p-6 relative z-10">
         <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center border border-orange-500/30">
               <Zap size={18} className="text-orange-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--foreground)] flex items-center gap-2">
                Streak Intelligence
                 <span className="text-[10px] bg-[var(--accent)] text-black px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  AI
                </span>
              </h3>
              <p className="text-xs text-[var(--muted)]">Predictive behavior analysis</p>
            </div>
          </div>
          
           <div className={cn("px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 shadow-sm", riskBg, riskColor, riskBorder)}>
              <RiskIcon size={12} strokeWidth={3} />
              {riskLevel} Risk
           </div>
        </div>

        {/* Risk Score Gauge (Simplified Bar for now) */}
         <div className="mb-6">
            <div className="flex justify-between text-xs font-semibold mb-2">
                <span className="text-[var(--muted)]">Risk Score</span>
                <span className={riskColor}>{riskScore}/100</span>
            </div>
            <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden flex">
                <div 
                  className={cn("h-full transition-all duration-1000 rounded-full", riskScore >= 70 ? 'bg-red-500' : riskScore >= 40 ? 'bg-amber-500' : 'bg-green-500')} 
                  style={{ width: `${riskScore}%` }}
                />
            </div>
         </div>

        {/* Prediction / Coaching Text */}
        <div className="p-4 rounded-xl bg-[var(--elevated)] border border-[var(--border)] mb-4">
           <p className="text-sm font-medium text-[var(--foreground)] leading-relaxed">
             {prediction}
           </p>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col justify-center">
              <span className="text-[10px] uppercase font-bold text-[var(--muted)] tracking-wider mb-1">Current Streak</span>
              <span className="text-lg font-bold text-orange-500 flex items-center gap-1">
                 {currentStreak} <span className="text-xs">days</span> 
              </span>
            </div>
            <div className={cn("p-3 rounded-xl border flex flex-col justify-center", isWeakDayToday ? 'bg-red-500/5 border-red-500/20' : 'bg-[var(--background)] border-[var(--border)]')}>
               <span className="text-[10px] uppercase font-bold text-[var(--muted)] tracking-wider mb-1 flex items-center gap-1">
                 Pending Today
                 {isWeakDayToday && <AlertTriangle size={10} className="text-red-500" />}
               </span>
               <span className={cn("text-lg font-bold", pendingToday.length > 0 ? "text-[var(--foreground)]" : "text-[var(--success)]")}>
                 {pendingToday.length} <span className="text-xs font-normal text-[var(--muted)]">habits</span>
               </span>
            </div>
        </div>

      </CardContent>
    </Card>
  );
}
