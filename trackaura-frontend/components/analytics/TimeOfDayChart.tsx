'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip } from 'recharts';

interface TimeOfDayProps {
  data: {
    name: string;
    value: number;
    percentage: number;
  }[];
}

const TIME_COLORS = {
  Morning: '#FDE047',   // Yellow
  Afternoon: '#F97316', // Orange
  Evening: '#6366F1',   // Indigo
};

export function TimeOfDayChart({ data }: TimeOfDayProps) {
  return (
    <Card className="shadow-md h-full">
      <CardHeader>
        <CardTitle className="text-lg">Time of Day Preferences</CardTitle>
      </CardHeader>
      <CardContent className="h-80 flex flex-col items-center justify-center text-center pb-8 p-4 pt-0">
        {!data || data.reduce((acc, curr) => acc + curr.value, 0) === 0 ? (
          <div className="text-sm text-gray-400">Not enough data to calculate time preferences.</div>
        ) : (
          <>
            <div className="w-full h-48 pr-8">
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                    >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={TIME_COLORS[entry.name as keyof typeof TIME_COLORS] || '#ccc'} />
                    ))}
                    </Pie>
                    <RechartsTooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(val: any) => [`${val} habits`, 'Completed']}
                    />
                </PieChart>
                </ResponsiveContainer>
            </div>
            
            <div className="flex gap-4 mt-6">
                {data.map(d => (
                   <div key={d.name} className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: TIME_COLORS[d.name as keyof typeof TIME_COLORS] }} />
                          {d.name}
                      </div>
                      <span className="font-bold text-lg">{d.percentage}%</span>
                   </div>
                ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
