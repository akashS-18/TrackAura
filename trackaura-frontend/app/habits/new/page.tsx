'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../../components/layout/PageContainer';
import { HabitForm } from '../../../components/habits/HabitForm';
import { useHabitsStore } from '../../../store/habitsStore';
import { useAuthStore } from '../../../store/authStore';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewHabitPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { createHabit } = useHabitsStore();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      await createHabit(data);
      router.push('/tracker');
    } catch (error) {
      console.error('Failed to create habit:', error);
      alert('Failed to create habit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !isAuthenticated) return null;

  return (
    <PageContainer>
      <div className="mb-6">
        <Link href="/tracker" className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-[var(--accent)] transition-colors mb-4 gap-1">
          <ArrowLeft size={16} /> Back to Tracker
        </Link>
        <h1 className="text-3xl font-bold tracking-tight">Add New Habit</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Start tracking a new routine.</p>
      </div>

      <div className="max-w-3xl mx-auto py-8">
        <HabitForm 
          onSubmit={handleSubmit} 
          onCancel={() => router.back()} 
          isLoading={isSubmitting} 
        />
      </div>
    </PageContainer>
  );
}
