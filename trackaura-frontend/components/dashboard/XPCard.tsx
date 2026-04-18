import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { Award } from 'lucide-react';

interface XPCardProps {
  levelInfo?: {
    level: number;
    title: string;
    minXP: number;
    maxXP: number;
    progressPercent: number;
  };
  totalXP: number;
}

export const XPCard = ({ levelInfo, totalXP }: XPCardProps) => {
  if (!levelInfo) return null;

  return (
    <Card className="bg-[var(--card)] border border-[var(--border)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">XP & Level</CardTitle>
        <Award className="h-4 w-4 text-[var(--accent)]" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-[var(--foreground)]">{totalXP} <span className="text-sm font-normal text-[var(--muted)]">XP</span></div>
        <div className="flex items-center gap-2 mt-4 text-sm text-[var(--muted)]">
          <span className="font-semibold text-[var(--foreground)]">Level {levelInfo.level}:</span> 
          {levelInfo.title}
        </div>
        <div className="mt-3 h-2 w-full bg-[#1F2937] rounded-full overflow-hidden">
          <div 
            className="h-full bg-[var(--accent)] transition-all duration-500 ease-out"
            style={{ width: `${levelInfo.progressPercent}%` }}
          />
        </div>
        <p className="text-xs text-[var(--muted)] mt-2 text-right">
          {levelInfo.maxXP === Infinity ? 'Max Level reached' : `${levelInfo.maxXP - totalXP} XP to next level`}
        </p>
      </CardContent>
    </Card>
  );
};
