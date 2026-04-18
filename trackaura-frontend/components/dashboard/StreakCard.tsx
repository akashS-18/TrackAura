import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { Flame } from 'lucide-react';

interface StreakCardProps {
  currentStreak: number;
  bestStreak: number;
}

export const StreakCard = ({ currentStreak, bestStreak }: StreakCardProps) => {
  return (
    <Card className="bg-[var(--card)] border border-[var(--border)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Global Streak</CardTitle>
        <Flame className="h-4 w-4 text-[var(--accent)]" />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <div className="text-4xl font-bold tracking-tight text-[var(--foreground)]">
            {currentStreak}
          </div>
          <span className="text-sm font-medium text-[var(--muted)]">days</span>
        </div>
        <div className="mt-4 pt-4 border-t border-[var(--border)]">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-500">Best Streak</span>
            <span className="font-semibold">{bestStreak} days</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
