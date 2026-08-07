'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAuthStore } from '../../store/authStore';
import { Card, CardContent, CardHeader } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { BadgesPanel } from '../../components/dashboard/BadgesPanel';
import { UserCircle, Mail, Save, Loader2, Camera } from 'lucide-react';
import api from '../../lib/api';

export default function ProfilePage() {
  const router = useRouter();
  const { user, fetchProfile, isAuthenticated, isLoading } = useAuthStore();
  const [name, setName] = React.useState('');
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  React.useEffect(() => {
    if (user) {
      setName(user.name);
      if (user.avatar) setAvatarPreview(user.avatar);
    }
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should be less than 2MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const hasAvatarChanged = avatarPreview !== user?.avatar;
    if (name === user?.name && !hasAvatarChanged) return;

    setIsSaving(true);
    try {
      await api.put('/auth/me', { name, avatar: avatarPreview });
      await fetchProfile();
      alert('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile');
      alert('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !user) return null;

  return (
    <PageContainer>
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Your Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <Card className="text-center overflow-hidden">
              <div className="h-24 bg-gradient-to-r from-rose-200 to-pink-300 dark:from-rose-900/40 dark:to-pink-900/40" />
              <CardContent className="px-6 pb-6 relative">
                <div 
                  className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full mx-auto -mt-12 mb-4 border-4 border-white dark:border-gray-800 shadow-lg flex items-center justify-center text-4xl text-pink-300 relative group cursor-pointer overflow-hidden"
                  onClick={() => fileInputRef.current?.click()}
                  title="Click to change profile photo"
                >
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle size={64} />
                  )}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={24} className="text-white" />
                  </div>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageChange} 
                  accept="image/jpeg,image/png,image/webp" 
                  className="hidden" 
                />
                <h2 className="text-xl font-bold truncate">{user.name}</h2>
                <p className="text-sm text-gray-500 truncate mb-4">{user.email}</p>
                <div className="inline-block bg-[var(--accent)] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  Level {user.level} Tracker
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-2">
            <Card>
              <CardHeader className="border-b border-gray-100 dark:border-gray-800">
                <h3 className="text-lg font-semibold">Personal Information</h3>
              </CardHeader>
              <CardContent className="p-6">
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <UserCircle size={16} className="text-gray-400" /> Full Name
                    </label>
                    <Input 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      placeholder="Your name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                      <Mail size={16} className="text-gray-400" /> Email Address
                    </label>
                    <Input 
                      value={user.email} 
                      disabled 
                      className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500">Email addresses cannot be changed directly.</p>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={isSaving || !name.trim() || (name === user.name && avatarPreview === (user.avatar || null))}
                      className="gap-2"
                    >
                      {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                      Save Changes
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="mt-8">
              <BadgesPanel />
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
