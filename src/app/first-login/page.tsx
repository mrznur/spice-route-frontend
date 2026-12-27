'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { ApiError } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function FirstLoginPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [temporaryPassword, setTemporaryPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace('/login');
    else if (!user.mustChangePassword) router.replace(user.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard');
  }, [isLoading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!temporaryPassword) return setError('Enter the current password provided by your restaurant owner or already in use on your account.');
    if (newPassword.length < 8 || newPassword.length > 72) return setError('Choose a password between 8 and 72 characters.');
    if (!/^[\\x20-\\x7E]+$/.test(newPassword)) return setError('Use printable English/ASCII characters only.');
    if (newPassword !== confirmPassword) return setError('The new passwords do not match.');

    setIsSaving(true);
    try {
      await api.post('/api/auth/change-password', { currentPassword: temporaryPassword, newPassword });
      await logout();
      toast.success('Password updated. Sign in with your new password.');
      router.replace('/login?passwordChanged=1');
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      setError(axiosError.response?.data?.error || 'Unable to update your password. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading || !user || !user.mustChangePassword) {
    return <main className="min-h-screen flex items-center justify-center bg-[#F7F9F6]"><p className="text-sm text-[#667085]">Loading secure account setup…</p></main>;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F7F9F6] px-4 py-10">
      <section className="w-full max-w-md rounded-xl border border-[#E3E9E1] bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#438A3B]">SPICEROUTE / ACCOUNT SECURITY</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[#17211A]">Set your new password</h1>
        <p className="mt-2 text-sm leading-6 text-[#667085]">Your account requires a password update before you can continue to your {user.role.replace('_', ' ').toLowerCase()} workspace. Choose a private password that only you know.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="temporary-password">Current password</Label>
            <Input id="temporary-password" type="password" autoComplete="current-password" value={temporaryPassword} onChange={e => setTemporaryPassword(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} maxLength={72} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={8} maxLength={72} required />
          </div>
          <p className="text-xs text-[#667085]">8–72 characters. Use printable English/ASCII characters.</p>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" disabled={isSaving} className="h-11 w-full bg-[#53A548] text-white hover:bg-[#438A3B]">{isSaving ? 'Updating password…' : 'Set password and continue'}</Button>
        </form>
        <button type="button" onClick={async () => { await logout(); router.replace('/login'); }} className="mt-4 w-full text-sm font-medium text-[#667085] hover:text-[#438A3B]">Sign out</button>
      </section>
    </main>
  );
}
