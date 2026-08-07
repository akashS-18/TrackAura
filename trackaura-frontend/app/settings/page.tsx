'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAuthStore } from '../../store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Moon, Sun, Monitor, Bell, Shield, Paintbrush } from 'lucide-react';
import api from '../../lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const { user, fetchProfile, isAuthenticated, isLoading } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [isSaving, setIsSaving] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  const handleSaveTheme = async (selectedTheme: 'light' | 'dark' | 'system') => {
    if (setTheme) {
      setTheme(selectedTheme);
    }
    setIsSaving(true);
    try {
      await api.put('/auth/theme', { themeMode: selectedTheme });
      await fetchProfile();
    } catch (error) {
      console.error('Failed to update theme user preference');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !user || !mounted) return null;

  return (
    <PageContainer>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Settings</h1>

        <div className="grid gap-6">
          {/* Appearance Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Paintbrush className="text-[var(--accent)]" size={20} /> Appearance
              </CardTitle>
              <CardDescription>Customize how TrackAura looks on your device.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => handleSaveTheme('light')}
                  className={`flex flex-col items-center justify-center p-4 w-32 rounded-xl border-2 transition-all ${
                    theme === 'light' ? 'border-[var(--accent)] bg-pink-50 dark:bg-pink-900/20' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'
                  }`}
                  disabled={isSaving}
                >
                  <Sun size={24} className="mb-2 text-orange-500" />
                  <span className="text-sm font-medium">Light</span>
                </button>
                <button
                  onClick={() => handleSaveTheme('dark')}
                  className={`flex flex-col items-center justify-center p-4 w-32 rounded-xl border-2 transition-all ${
                    theme === 'dark' ? 'border-[var(--accent)] bg-pink-50 dark:bg-pink-900/20' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'
                  }`}
                  disabled={isSaving}
                >
                  <Moon size={24} className="mb-2 text-indigo-500" />
                  <span className="text-sm font-medium">Dark</span>
                </button>
                <button
                  onClick={() => handleSaveTheme('system')}
                  className={`flex flex-col items-center justify-center p-4 w-32 rounded-xl border-2 transition-all ${
                    theme === 'system' ? 'border-[var(--accent)] bg-pink-50 dark:bg-pink-900/20' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'
                  }`}
                  disabled={isSaving}
                >
                  <Monitor size={24} className="mb-2 text-gray-500" />
                  <span className="text-sm font-medium">System</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Notifications Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="text-green-500" size={20} /> Notifications
              </CardTitle>
              <CardDescription>Manage your habit reminders and email updates.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-lg">
                <div>
                  <div className="font-medium">Daily Reminders</div>
                  <div className="text-sm text-gray-500">Push notifications to log your habits</div>
                </div>
                <div className="w-12 h-6 bg-gray-200 dark:bg-gray-700 rounded-full cursor-not-allowed opacity-50 relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5" />
                </div>
              </div>
              <p className="text-xs text-orange-500 italic">Push notifications require Premium PWA activation.</p>
            </CardContent>
          </Card>

          {/* Account Settings Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="text-green-500" size={20} /> Privacy & Data
              </CardTitle>
              <CardDescription>Manage your account data and privacy.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button variant="outline" className="w-full sm:w-auto">Export All User Data (JSON)</Button>
              <p className="text-xs text-gray-500">Download a copy of everything TrackAura knows about you.</p>
            </CardContent>
            <CardFooter className="border-t border-gray-100 dark:border-gray-800 pt-4">
              <Button variant="danger" className="w-full sm:w-auto">Delete Account</Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
