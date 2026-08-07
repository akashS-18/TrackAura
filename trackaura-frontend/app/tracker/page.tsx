'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { HabitGrid } from '../../components/tracker/HabitGrid';
import { useAuthStore } from '../../store/authStore';
import { useHabitsStore } from '../../store/habitsStore';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { FireLoader } from '../../components/common/FireLoader';
import { Button } from '../../components/common/Button';

export default function TrackerPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { habits, logs, fetchHabits, fetchLogsForMonth, toggleHabit, isLoading: habitsLoading } = useHabitsStore();
  
  const [currentDate, setCurrentDate] = React.useState(new Date());

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchHabits();
    }
  }, [isAuthenticated, fetchHabits]);

  React.useEffect(() => {
    if (isAuthenticated) {
      fetchLogsForMonth(currentDate.getMonth() + 1, currentDate.getFullYear());
    }
  }, [isAuthenticated, currentDate, fetchLogsForMonth]);

  if (authLoading || (habitsLoading && habits.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
        <FireLoader size="lg" text="Loading your habits..." />
      </div>
    );
  }

  // Generate month dates array locally
  const getDates = (year: number, month: number) => {
    const dates = [];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = String(i).padStart(2, '0');
      const m = String(month + 1).padStart(2, '0');
      dates.push(`${year}-${m}-${d}`);
    }
    return dates;
  };

  const monthDates = getDates(currentDate.getFullYear(), currentDate.getMonth());
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const goToday = () => setCurrentDate(new Date());

  return (
    <PageContainer>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Habit Tracker</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Check off your daily consistency.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-[var(--card)] p-1.5 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth}>
            <ChevronLeft size={18} />
          </Button>
          <div className="flex items-center gap-2 px-3 font-semibold min-w-[140px] justify-center">
            <Calendar size={16} className="text-[var(--accent)]" />
            <span className="text-sm">{monthName}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} disabled={currentDate.getMonth() >= new Date().getMonth() && currentDate.getFullYear() >= new Date().getFullYear()}>
            <ChevronRight size={18} />
          </Button>
          <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-1"></div>
          <Button variant="ghost" size="sm" onClick={goToday} className="text-xs">Today</Button>
        </div>
      </div>

      <HabitGrid 
        habits={habits}
        dates={monthDates}
        logs={logs}
        onToggle={toggleHabit}
      />
    </PageContainer>
  );
}
