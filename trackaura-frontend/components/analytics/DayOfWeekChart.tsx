'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';

interface DayOfWeekProps {
  data: {
    name: string;
    completed: number;
    total: number;
    percentage: number;
  }[];
}

export function DayOfWeekChart({ data }: DayOfWeekProps) {
  return (
    <Card className="shadow-md h-full">
      <CardHeader>
        <CardTitle className="text-lg">Weekday Consistency</CardTitle>
      </CardHeader>
      <CardContent className="h-80 flex items-center justify-center text-center p-4">
        {!data || data.length === 0 ? (
          <div className="text-sm text-gray-400">Not enough data to calculate week averages.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: 'var(--muted)' }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: 'var(--muted)' }} 
                tickFormatter={(val) => `${val}%`}
              />
              <RechartsTooltip 
                cursor={{ fill: 'var(--accent)', opacity: 0.1 }}
                contentStyle={{ borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--elevated)', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
                formatter={(val: any) => [`${val}%`, 'Completion Rate']}
              />
              <Bar 
                dataKey="percentage" 
                fill="var(--accent)" 
                radius={[4, 4, 0, 0]} 
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
