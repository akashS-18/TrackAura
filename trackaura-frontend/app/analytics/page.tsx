'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/common/Card';
import { useAuthStore } from '../../store/authStore';
import { useAnalyticsStore } from '../../store/analyticsStore';
import { SummaryCard } from '../../components/dashboard/SummaryCard';
import { FireLoader } from '../../components/common/FireLoader';
import { TimeOfDayChart } from '../../components/analytics/TimeOfDayChart';
import { DayOfWeekChart } from '../../components/analytics/DayOfWeekChart';
import { HeatmapChart } from '../../components/analytics/HeatmapChart';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export default function AnalyticsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { data, fetchAnalytics, isLoading } = useAnalyticsStore();

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics();
    }
  }, [isAuthenticated, fetchAnalytics]);

  if (authLoading || isLoading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <FireLoader size="lg" text="Crunching your analytics..." />
      </div>
    );
  }

  // Format daily data for charts
  const dailyChartData = data.dailyData.map(d => ({
    name: new Date(d.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    completed: d.completed,
    total: d.total,
    percentage: d.percentage
  })).slice(-14); // Last 14 days

  // Format category data for Pie chart
  const pieData = data.categoryData.filter(c => c.completions > 0).map(c => ({
    name: c.name,
    value: c.completions,
    color: c.color || '#4CAF50'
  }));

  const COLORS = ['#F9A8D4', '#6EE7B7', '#93C5FD', '#FCD34D', '#C4B5FD', '#FCA5A5'];

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Insights</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Visualize your consistency and habits over time.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryCard 
          title="Total Habits Tracked" 
          value={data.overview.totalHabits} 
          subtitle="Active habits this month" 
          icon="target"
        />
        <SummaryCard 
          title="Total Check-ins" 
          value={data.overview.totalCompleted} 
          subtitle="Completions this month" 
          icon="check"
        />
        <SummaryCard 
          title="Average Completion" 
          value={`${data.overview.completionPercentage}%`} 
          subtitle="Overall success rate" 
          icon="target"
        />
        <SummaryCard 
          title="Most Consistent" 
          value={data.habitData.reduce((prev, current) => (prev.percentage > current.percentage) ? prev : current, { title: 'N/A', percentage: -1 }).title || 'N/A'} 
          subtitle="Best performing habit" 
          icon="check"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Daily Completion Line Chart */}
        <Card className="col-span-1 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Daily Consistency (Last 14 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyChartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="completed" name="Completed" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Time of Day Preferences */}
        <div className="col-span-1 h-80">
          <TimeOfDayChart data={data.timeOfDayData || []} />
        </div>

        {/* Day of Week Breakdown */}
        <div className="col-span-1 h-80">
          <DayOfWeekChart data={data.dayOfWeekData || []} />
        </div>
      </div>

      <div className="mb-8">
        <HeatmapChart data={data.dailyData || []} />
      </div>

      {/* Habit Performance Detail Table */}
      <h2 className="text-xl font-semibold mb-4 px-1 mt-12">Individual Habit Performance</h2>
      <div className="bg-[var(--card)] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden mb-12">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className="px-6 py-4">Habit</th>
                <th className="px-6 py-4 text-center">Success Rate</th>
                <th className="px-6 py-4 text-center">Completions</th>
                <th className="px-6 py-4 text-center">Current Streak</th>
                <th className="px-6 py-4 text-center">Best Streak</th>
              </tr>
            </thead>
            <tbody>
              {data.habitData.length === 0 ? (
                 <tr>
                 <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No habits tracked this month.</td>
               </tr>
              ) : (
                data.habitData.map((habit) => (
                  <tr key={habit.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                    <td className="px-6 py-4 font-medium flex items-center gap-3">
                      <span>{habit.icon}</span> <span>{habit.title}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="w-full max-w-[120px] mx-auto bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                        <div 
                          className="bg-[var(--accent)] h-2.5 rounded-full" 
                          style={{ width: `${habit.percentage}%` }}
                        ></div>
                      </div>
                      <div className="text-xs mt-1 text-gray-500">{habit.percentage}%</div>
                    </td>
                    <td className="px-6 py-4 text-center">{habit.completions} / {habit.total}</td>
                    <td className="px-6 py-4 text-center font-semibold text-orange-500">{habit.currentStreak} 🔥</td>
                    <td className="px-6 py-4 text-center font-semibold text-gray-600 dark:text-gray-300">{habit.bestStreak}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageContainer>
  );
}
