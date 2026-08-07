'use client';

import * as React from 'react';
import { useGamificationStore } from '../../store/gamificationStore';
import { Card, CardContent } from '../common/Card';
import { Battery, BatteryMedium, BatteryWarning, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';

export function BurnoutIndicator() {
  const { streakIntelligence, streakLoading } = useGamificationStore();

  if (streakLoading || !streakIntelligence) return null;

  const { burnoutScore } = streakIntelligence;

  // Render logic based on the 0-100 Burnout Score
  let statusText = 'Optimal Load';
  let Icon = Battery;
  let colorClass = 'text-green-500';
  let bgClass = 'bg-green-500/10';
  let borderClass = 'border-green-500/20';

  if (burnoutScore >= 70) {
    statusText = 'Burnout Risk';
    Icon = AlertTriangle;
    colorClass = 'text-red-500';
    bgClass = 'bg-red-500/10';
    borderClass = 'border-red-500/20';
  } else if (burnoutScore >= 40) {
    statusText = 'Heavy Load';
    Icon = BatteryWarning;
    colorClass = 'text-amber-500';
    bgClass = 'bg-amber-500/10';
    borderClass = 'border-amber-500/20';
  } else if (burnoutScore >= 20) {
    statusText = 'Active Load';
    Icon = BatteryMedium;
    colorClass = 'text-blue-500';
    bgClass = 'bg-blue-500/10';
    borderClass = 'border-blue-500/20';
  }

  return (
    <Card className={cn("overflow-hidden transition-all duration-500 border relative", borderClass)}>
      {/* Background ambient glow if burnout risk is high */}
      {burnoutScore >= 70 && (
        <div className="absolute inset-0 bg-red-500/5 blur-xl animate-pulse z-0 pointer-events-none" />
      )}
      
      <CardContent className="p-4 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center border", bgClass, borderClass)}>
            <Icon size={18} className={colorClass} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="text-sm font-bold flex items-center gap-2">
              Behavioral Load
              {burnoutScore >= 70 && (
                <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
                  Warning
                </span>
              )}
            </h3>
            <p className="text-xs text-[var(--muted)]">{statusText}</p>
          </div>
        </div>

        <div className="w-full md:w-1/2 flex flex-col gap-1.5">
          <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
            <span className="text-[var(--muted)]">Capacity Used</span>
            <span className={colorClass}>{burnoutScore}%</span>
          </div>
          <div className="h-1.5 w-full bg-[var(--elevated)] rounded-full overflow-hidden">
            <div 
              className={cn("h-full rounded-full transition-all duration-1000", colorClass.replace('text-', 'bg-'))}
              style={{ width: `${burnoutScore}%` }}
            />
          </div>
          {burnoutScore >= 70 && (
            <p className="text-[10px] text-red-500/80 mt-1 pl-1 border-l-2 border-red-500/30">
              Consider reducing or pausing your hardest habits to restore balance.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
