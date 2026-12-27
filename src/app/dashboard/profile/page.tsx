'use client';

import dynamic from 'next/dynamic';

import {
  profileSchema,
  notificationSchema,
  type ExtendedUser,
  type ProfileFormData,
  type NotificationFormData,
} from '@/components/profile/types';

import {useEffect, useState} from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import {
  User, Building2, MapPin, Shield, Settings, LogOut,
  Camera, Loader2, Bell,
} from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type {ApiError} from '@/types';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

const ProfileTab = dynamic(
  () => import('@/components/profile/ProfileTab'),
  {
    loading: () => (
      <div
        className="animate-pulse rounded-xl h-64"
        style={{ background: 'var(--ds-elevated)' }}
      />
    ),
  }
);

const NotificationsTab = dynamic(
  () => import('@/components/profile/NotificationsTab'),
  {
    loading: () => (
      <div
        className="animate-pulse rounded-xl h-64"
        style={{ background: 'var(--ds-elevated)' }}
      />
    ),
  }
);

const SecurityTab = dynamic(
  () => import('@/components/profile/SecurityTab'),
  {
    loading: () => (
      <div
        className="animate-pulse rounded-xl h-64"
        style={{ background: 'var(--ds-elevated)' }}
      />
    ),
  }
);

const BillingTab = dynamic(
  () => import('@/components/profile/BillingTab'),
  {
    loading: () => (
      <div
        className="animate-pulse rounded-xl h-64"
        style={{ background: 'var(--ds-elevated)' }}
      />
    ),
  }
);

export default function ProfilePage() {
  const { user: baseUser, isSuperAdmin, isOwner, logout, updateUser, isLoading: authLoading } = useAuth();
  const user = baseUser as ExtendedUser;
  const userId = baseUser?.id;
  const [profile, setProfile] = useState<ExtendedUser | null>(null);
  const displayUser = user ? { ...user, ...profile } : null;
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'billing'>('profile');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
    },
  });

  const {
    handleSubmit: handleSubmitNotif,
    watch,
    setValue: setNotificationValue,
    reset: resetNotifications,
    formState: { isSubmitting: isSubmittingNotif },
  } = useForm<NotificationFormData>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      emailNotifications: true,
      pushNotifications: true,
      weeklyReports: true,
      marketingEmails: false,
    },
  });

  useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (authLoading || !userId) return;

    let cancelled = false;
    let loadedAvatarUrl: string | null = null;

    async function loadProfile() {
      try {
        const response = await api.get<ExtendedUser>('/api/users/me');
        const data = response.data;
        if (cancelled) return;

        setProfile(data);
        reset({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
        });
        resetNotifications({
          emailNotifications: data.emailNotifications ?? true,
          pushNotifications: data.pushNotifications ?? true,
          weeklyReports: data.weeklyReports ?? true,
          marketingEmails: data.marketingEmails ?? false,
        });

        if (data.hasAvatar) {
          const image = await api.get('/api/users/me/avatar', { responseType: 'blob' });
          loadedAvatarUrl = URL.createObjectURL(image.data);
          if (!cancelled) setAvatarPreview(loadedAvatarUrl);
          else URL.revokeObjectURL(loadedAvatarUrl);
        } else {
          setAvatarPreview(null);
        }
      } catch (error) {
        const axiosError = error as AxiosError<ApiError>;
        toast.error(axiosError.response?.data?.error || 'Unable to load your profile.');
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
      if (loadedAvatarUrl) URL.revokeObjectURL(loadedAvatarUrl);
    };
  }, [authLoading, userId, reset, resetNotifications]);

  if (authLoading || !user) {
    return (
      <div className="space-y-6 animate-pulse">
        <div>
          <div className="h-7 w-36 rounded" style={{ background: 'var(--ds-elevated)' }} />
          <div className="mt-2 h-4 w-64 rounded" style={{ background: 'var(--ds-elevated)' }} />
        </div>

        <div className="flex gap-3 border-b pb-3" style={{ borderColor: 'var(--ds-border)' }}>
          {[80, 110, 85].map((width) => (
            <div key={width} className="h-9 rounded-lg" style={{ width, background: 'var(--ds-elevated)' }} />
          ))}
        </div>

        <div className="rounded-xl border p-6 space-y-6" style={{ background: 'var(--ds-card)', borderColor: 'var(--ds-border)' }}>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full" style={{ background: 'var(--ds-elevated)' }} />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 rounded" style={{ background: 'var(--ds-elevated)' }} />
              <div className="h-3 w-28 rounded" style={{ background: 'var(--ds-elevated)' }} />
            </div>
          </div>

          {[1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <div className="h-3 w-20 rounded" style={{ background: 'var(--ds-elevated)' }} />
              <div className="h-10 w-full rounded-lg" style={{ background: 'var(--ds-elevated)' }} />
            </div>
          ))}

          <div className="h-10 w-28 rounded-lg" style={{ background: 'var(--ds-elevated)' }} />
        </div>
      </div>
    );
  }

  const profileUser = displayUser ?? user;
  const roleLabel = isSuperAdmin ? 'Super Admin' : isOwner ? 'Owner' : profileUser.role;
  const roleColor = isSuperAdmin
    ? { bg: 'var(--ds-accent-muted)', text: 'var(--ds-accent-text)' }
    : isOwner
    ? { bg: 'var(--ds-amber-muted)', text: 'var(--ds-amber-text)' }
    : { bg: 'var(--ds-elevated)', text: 'var(--ds-text-2)' };

  const initials = profileUser.name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?';

  async function onSubmitProfile(values: ProfileFormData) {
    setIsSaving(true);
    try {
      const response = await api.put<ExtendedUser>('/api/users/me', {
        name: values.name,
        phone: values.phone,
      });
      setProfile(response.data);
      updateUser({ name: response.data.name });
      reset({
        name: response.data.name,
        email: response.data.email,
        phone: response.data.phone || '',
      });
      toast.success('Profile updated successfully');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  }

  async function onSubmitNotifications(values: NotificationFormData) {
    setIsSaving(true);
    try {
      const response = await api.put<ExtendedUser>('/api/users/me/notifications', values);
      setProfile(response.data);
      toast.success('Notification preferences saved');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'image/png' && file.type !== 'image/jpeg') {
      toast.error('Please select a PNG or JPEG image');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2 MB or smaller');
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploadingAvatar(true);

    try {
      await api.post('/api/users/me/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const image = await api.get('/api/users/me/avatar', { responseType: 'blob' });
      setAvatarPreview(URL.createObjectURL(image.data));
      setProfile((current) => current ? { ...current, hasAvatar: true } : current);
      toast.success('Profile picture updated');
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(axiosError.response?.data?.error || 'Failed to upload profile picture');
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = '';
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } finally {
      router.replace('/login');
    }
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  if (isOwner || isSuperAdmin) {
    tabs.push({ id: 'billing', label: 'Billing', icon: Settings });
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--ds-bg)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--ds-text)' }}>Profile</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--ds-text-2)' }}>
              Manage your account settings and preferences
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              disabled={isLoggingOut}
              aria-label={isLoggingOut ? 'Signing out' : 'Sign out'}
            >
              {isLoggingOut ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <LogOut className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Profile Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="relative">
                <Avatar className="size-24">
                  <AvatarImage
                    src={avatarPreview || profileUser.avatar}
                    alt={profileUser.name}
                    className="object-[50%_15%]"
                  />
                  <AvatarFallback className="text-2xl">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <label className="absolute bottom-0 right-0 cursor-pointer">
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={handleAvatarChange}
                    disabled={isUploadingAvatar}
                    className="sr-only"
                  />
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center"
                    style={{
                      background: 'var(--ds-accent)',
                      color: '#fff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                      opacity: isUploadingAvatar ? 0.7 : 1,
                      cursor: isUploadingAvatar ? 'not-allowed' : 'pointer',
                    }}
                    aria-label={isUploadingAvatar ? 'Uploading avatar' : 'Change avatar'}
                  >
                    {isUploadingAvatar ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Camera className="h-4 w-4" />
                    )}
                  </div>
                </label>
              </div>
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                  <h2 className="text-xl font-bold" style={{ color: 'var(--ds-text)' }}>{profileUser.name}</h2>
                  <Badge variant="outline" style={{ background: roleColor.bg, color: roleColor.text }}>
                    {roleLabel}
                  </Badge>
                </div>
                <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>{profileUser.email}</p>
                {profileUser.restaurantName && (
                  <p className="text-sm mt-1 flex items-center justify-center sm:justify-start gap-1" style={{ color: 'var(--ds-text-3)' }}>
                    <Building2 className="h-3.5 w-3.5" />
                    {profileUser.restaurantName}
                  </p>
                )}
                {profileUser.branchName && !isSuperAdmin && (
                  <p className="text-sm mt-1 flex items-center justify-center sm:justify-start gap-1" style={{ color: 'var(--ds-text-3)' }}>
                    <MapPin className="h-3.5 w-3.5" />
                    {profileUser.branchName}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Card>
          <CardHeader className="border-b p-4 pb-2">
            <div className="flex flex-wrap gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--ds-accent)] text-white'
                      : 'text-[var(--ds-text-2)] hover:text-[var(--ds-text)] hover:bg-[var(--ds-hover)]'
                  }`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {activeTab === 'profile' && (
              <ProfileTab
                user={profileUser}
                register={register}
                handleSubmit={handleSubmit(onSubmitProfile)}
                errors={errors}
                isSubmitting={isSubmitting || isSaving}
                isSaving={isSaving}
              />
            )}
            {activeTab === 'notifications' && (
              <NotificationsTab
                setValue={setNotificationValue}
                handleSubmit={handleSubmitNotif(onSubmitNotifications)}
                isSubmitting={isSubmittingNotif || isSaving}
                isSaving={isSaving}
                watch={watch}
              />
            )}
            {activeTab === 'security' && <SecurityTab />}
            {activeTab === 'billing' && <BillingTab isSuperAdmin={isSuperAdmin} />}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}











