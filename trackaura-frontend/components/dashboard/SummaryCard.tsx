import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../common/Card';
import { Target, CheckCircle2 } from 'lucide-react';

interface SummaryCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: 'target' | 'check';
  trend?: { value: string; positive: boolean };
}

export const SummaryCard = ({ title, value, subtitle, icon, trend }: SummaryCardProps) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-[var(--muted)]">{title}</CardTitle>
        {icon === 'target' ? (
          <Target className="h-4 w-4 text-green-500" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-[var(--success)]" />
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-[var(--foreground)]">{value}</div>
        <div className="flex items-center mt-1">
          {trend && (
            <span className={`text-xs mr-2 font-medium ${trend.positive ? 'text-[var(--success)]' : 'text-red-500'}`}>
              {trend.value}
            </span>
          )}
          <p className="text-xs text-[var(--muted)]">{subtitle}</p>
        </div>
      </CardContent>
    </Card>
  );
};
