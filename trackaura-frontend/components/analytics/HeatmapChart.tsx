'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { cn } from '../../lib/utils';

interface HeatmapProps {
  data: {
    date: string;
    percentage: number;
    completed: number;
    total: number;
  }[];
}

export function HeatmapChart({ data }: HeatmapProps) {
  // Sort data by date ascending
  const sortedData = [...(data || [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (sortedData.length === 0) {
    return (
      <Card className="shadow-md h-full">
        <CardHeader>
          <CardTitle className="text-lg">Consistency Map (This Month)</CardTitle>
        </CardHeader>
        <CardContent className="h-40 flex items-center justify-center text-center p-4">
          <div className="text-sm text-gray-400">Not enough data to calculate week averages.</div>
        </CardContent>
      </Card>
    );
  }

  // Calculate intensity class based on percentage
  const getIntensityClass = (percentage: number) => {
    if (percentage === 0) return 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    if (percentage < 30) return 'bg-green-200 dark:bg-green-900/50 border-green-300 dark:border-green-800';
    if (percentage < 60) return 'bg-green-400 dark:bg-green-700/70 border-green-500 dark:border-green-600';
    if (percentage < 90) return 'bg-green-500 dark:bg-green-600 border-green-600 dark:border-green-500';
    return 'bg-green-600 dark:bg-green-500 border-green-700 dark:border-green-400 shadow-[0_0_8px_rgba(34,197,94,0.4)]';
  };

  return (
    <Card className="shadow-md overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Consistency Map</CardTitle>
          <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
             <span>Less</span>
             <div className="w-2.5 h-2.5 rounded-sm bg-gray-100 dark:bg-gray-800" />
             <div className="w-2.5 h-2.5 rounded-sm bg-green-200 dark:bg-green-900/50" />
             <div className="w-2.5 h-2.5 rounded-sm bg-green-400 dark:bg-green-700/70" />
             <div className="w-2.5 h-2.5 rounded-sm bg-green-600 dark:bg-green-500" />
             <span>More</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6">
         <div className="flex flex-wrap gap-2 justify-center">
            {sortedData.map((day) => {
                const dateObj = new Date(day.date);
                const dayStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                
                return (
                    <div 
                        key={day.date}
                        className="group relative"
                    >
                        <div 
                            className={cn(
                                "w-6 h-6 sm:w-8 sm:h-8 rounded-md border transition-all duration-300",
                                getIntensityClass(day.percentage)
                            )}
                        />
                        {/* Tooltip */}
                        <div className="absolute opacity-0 group-hover:opacity-100 transition-opacity z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-[140px] p-2 rounded-lg bg-[var(--elevated)] border border-[var(--border)] shadow-xl text-center pointer-events-none">
                            <p className="text-xs font-bold text-[var(--foreground)]">{dayStr}</p>
                            <p className="text-[10px] text-[var(--muted)] mt-1">{day.percentage}% Completed</p>
                            <p className="text-[10px] text-[var(--muted)]">{day.completed} of {day.total} habits</p>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-[var(--elevated)] border-r border-b border-[var(--border)] rotate-45 -mt-1" />
                        </div>
                    </div>
                );
            })}
         </div>
      </CardContent>
    </Card>
  );
}
