'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { XPCard } from '../../components/dashboard/XPCard';
import { StreakCard } from '../../components/dashboard/StreakCard';
import { SummaryCard } from '../../components/dashboard/SummaryCard';
import { NotificationPanel } from '../../components/dashboard/NotificationPanel';
import { WeeklyReportCard } from '../../components/dashboard/WeeklyReportCard';
import { BadgesPanel } from '../../components/dashboard/BadgesPanel';
import { StreakIntelligenceCard } from '../../components/dashboard/StreakIntelligenceCard';
import { DailyPlannerCard } from '../../components/dashboard/DailyPlannerCard';
import { DailyCoachingCard } from '../../components/dashboard/DailyCoachingCard';
import { BurnoutIndicator } from '../../components/dashboard/BurnoutIndicator';
import { useAuthStore } from '../../store/authStore';
import { useAnalyticsStore } from '../../store/analyticsStore';
import { PlusCircle, CheckCircle, Lock, Sparkles } from 'lucide-react';
import { FireLoader } from '../../components/common/FireLoader';
import { Button } from '../../components/common/Button';
import { Card, CardContent } from '../../components/common/Card';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const { user, fetchProfile, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { data, fetchAnalytics, isLoading: statsLoading } = useAnalyticsStore();

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchAnalytics();
    }
  }, [isAuthenticated, fetchAnalytics]);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || statsLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <FireLoader size="lg" text="Loading your dashboard..." />
      </div>
    );
  }

  // Derived mock data (fallback if API doesn't provide today explicitly in analytics API yet)
  const todayTotal = data?.overview?.totalHabits || 0;
  // This is a simplified fallback since our actual /analytics route returns daily arrays
  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayData = data?.dailyData?.find(d => d.date === todayDateStr);
  const completedToday = todayData?.completed || 0;
  const todayPct = todayTotal > 0 ? Math.round((completedToday / todayTotal) * 100) : 0;
  
  return (
    <PageContainer>
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.name} 👋</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here is your daily consistency report.</p>
        </div>
        <div className="flex items-center gap-3">
          <NotificationPanel />
          <Link href="/tracker">
            <Button variant="outline" className="gap-2">
              <CheckCircle size={16} /> Mark Habits
            </Button>
          </Link>
          <Link href="/habits/new">
            <Button className="gap-2">
              <PlusCircle size={16} /> Add Habit
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryCard 
          title="Today's Progress" 
          value={`${completedToday} / ${todayTotal}`} 
          subtitle="Habits completed today" 
          icon="check"
          trend={todayPct > 0 ? { value: `${todayPct}%`, positive: true } : undefined}
        />
        <XPCard totalXP={user.totalXP} levelInfo={user.levelInfo} />
        <StreakCard currentStreak={user.currentStreak || 0} bestStreak={user.bestStreak || 0} />
        <SummaryCard 
          title="Monthly Completion" 
          value={`${data?.overview?.completionPercentage || 0}%`} 
          subtitle="Consistent days this month" 
          icon="target"
        />
      </div>

      {/* Premium Teaser */}
      <Link href="/premium" className="block mb-8 group">
        <Card className="overflow-hidden border border-[var(--accent)]/30 bg-[var(--card)] hover:bg-[var(--elevated)] shadow-[0_0_15px_rgba(34,197,94,0.05)] transition-all cursor-pointer relative group">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-left w-full sm:w-auto">
              <div className="w-12 h-12 rounded-full border border-[var(--accent)] shadow-[0_0_10px_rgba(34,197,94,0.2)] bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] shrink-0">
                <Lock size={20} className="group-hover:hidden" />
                <Sparkles size={20} className="hidden group-hover:block" />
              </div>
              <div>
                <h3 className="text-lg font-bold flex items-center gap-2 text-[var(--foreground)]">
                  Unlock AI Insights <span className="bg-[var(--accent)] text-black font-extrabold text-xs uppercase px-2 py-0.5 rounded-full">Premium</span>
                </h3>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  Get smart analysis of your habits, predictive insights & personalized suggestions.
                </p>
              </div>
            </div>
            <div className="shrink-0 w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-black border-0 font-semibold shadow-sm">
                Upgrade to Premium
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Weekly Consistency</h2>
              <Link href="/analytics" className="text-sm text-[var(--accent)] hover:underline">View all</Link>
            </div>
            {/* Chart Placeholder / Implementation */}
            <div className="h-64 w-full bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center p-6 text-center">
              <span className="text-gray-400 mb-2">Recharts Graph will render here</span>
              <p className="text-xs text-gray-500">Go to Analytics tab for total breakdown</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AsHH Daily Planner */}
      <div className="mb-6">
        <DailyPlannerCard />
      </div>

      {/* AsHH 2.0 Daily Coaching */}
      <div className="mb-6">
        <DailyCoachingCard />
      </div>

      {/* Burnout Detection */}
      <div className="mb-8">
        <BurnoutIndicator />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Streak Intelligence */}
        <div className="lg:col-span-1">
          <StreakIntelligenceCard />
        </div>

        <Card className="bg-[var(--elevated)] border border-[var(--border)] text-[var(--foreground)] shadow-[0_4px_20px_rgba(0,0,0,0.5)] relative overflow-hidden lg:col-span-2">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent)]/10 rounded-full blur-2xl -mt-10 -mr-10" />
          <CardContent className="p-6 h-full flex flex-col justify-center text-center relative z-10">
            <span className="text-4xl mb-4 text-[var(--accent)] opacity-90">✨</span>
            <h3 className="text-xl font-bold mb-2">Keep your aura bright</h3>
            <p className="text-[var(--muted)] text-sm leading-relaxed mb-6">
              "We are what we repeatedly do. Excellence, then, is not an act, but a habit."
            </p>
            <p className="text-xs uppercase tracking-widest text-[var(--accent)] font-semibold">— Aristotle</p>
          </CardContent>
        </Card>
      </div>

      {/* Badges Panel */}
      <div className="mb-8">
        <BadgesPanel />
      </div>

      {/* Premium Weekly AI Report */}
      <WeeklyReportCard />
    </PageContainer>
  );
}
