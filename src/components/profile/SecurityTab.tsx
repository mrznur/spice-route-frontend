'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import {Shield, Loader2} from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type {ApiError} from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface ActiveSession {
  id: string;
  createdAt: string | number;
  expiresAt: string | number;
  current: boolean;
}

function formatSessionDate(value: string | number): string {
  const date = new Date(
    typeof value === 'number' ? value * 1000 : value
  );

  if (Number.isNaN(date.getTime())) return 'Unknown';

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function SecurityTab() {
  const { logout } = useAuth();
  const router = useRouter();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [isRevokingSessions, setIsRevokingSessions] = useState(false);
  const [revokeDialogOpen, setRevokeDialogOpen] = useState(false);

  const loadSessions = useCallback(async () => {
    setIsLoadingSessions(true);

    try {
      const response = await api.get<ActiveSession[]>('/api/auth/sessions');
      setSessions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(
        axiosError.response?.data?.error || 'Unable to load active sessions.'
      );
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const otherSessionCount = sessions.filter((session) => !session.current).length;

  async function handleRevokeOtherSessions() {
    if (isRevokingSessions || otherSessionCount === 0) return;

    setIsRevokingSessions(true);

    try {
      const response = await api.post<{ revokedCount: number }>(
        '/api/auth/sessions/revoke-others'
      );

      setRevokeDialogOpen(false);

      const revokedCount = response.data?.revokedCount ?? 0;
      toast.success(
        revokedCount === 1
          ? '1 other session signed out.'
          : `${revokedCount} other sessions signed out.`
      );

      await loadSessions();
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      toast.error(
        axiosError.response?.data?.error ||
          'Unable to sign out other sessions. Please try again.'
      );
    } finally {
      setIsRevokingSessions(false);
    }
  }

  function resetPasswordForm() {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFormError('');
  }

  function handleDialogChange(open: boolean) {
    if (isChangingPassword) return;

    setDialogOpen(open);

    if (!open) {
      resetPasswordForm();
    }
  }

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    if (!currentPassword) {
      setFormError('Enter your current password.');
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      setFormError('Your new password must be between 8 and 72 characters.');
      return;
    }

    if (!/^[\x20-\x7E]+$/.test(newPassword)) {
      setFormError('Use printable English/ASCII characters only.');
      return;
    }

    if (newPassword === currentPassword) {
      setFormError('Your new password must be different from your current password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setFormError('The new password and confirmation do not match.');
      return;
    }

    setIsChangingPassword(true);

    try {
      await api.post('/api/auth/change-password', {
        currentPassword,
        newPassword,
      });

      toast.success('Password changed successfully. Please sign in again.');

      setDialogOpen(false);
      resetPasswordForm();

      // The backend has revoked all sessions and cleared the auth cookies.
      // logout() also clears the local frontend authentication state.
      await logout();
      router.replace('/login');
    } catch (error) {
      const axiosError = error as AxiosError<ApiError>;
      const message = axiosError.response?.data?.error;

      setFormError(
        typeof message === 'string'
          ? message
          : 'Unable to change your password. Please check your current password and try again.'
      );
    } finally {
      setIsChangingPassword(false);
    }
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div className="space-y-1.5">
        <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
          Change password
        </h3>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Update your password to keep your account secure.
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full sm:w-auto"
        style={{ borderColor: 'var(--ds-border-2)', color: 'var(--ds-text)' }}
        onClick={() => setDialogOpen(true)}
      >
        Change password
      </Button>

      <Dialog open={dialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new password. You will
              need to sign in again after changing it.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                disabled={isChangingPassword}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                disabled={isChangingPassword}
                required
                minLength={8}
                maxLength={72}
              />
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                8–72 characters. Use printable English/ASCII characters.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isChangingPassword}
                required
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="text-sm"
                style={{ color: 'var(--ds-red-text)' }}
              >
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDialogChange(false)}
                disabled={isChangingPassword}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isChangingPassword}
                style={{ background: 'var(--ds-accent)', color: '#fff' }}
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Changing…
                  </>
                ) : (
                  'Update password'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Separator className="my-4" />

      <div className="space-y-1.5">
        <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
          Two-factor authentication
        </h3>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Add an extra layer of security to your account
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full sm:w-auto"
        disabled
        aria-disabled="true"
      >
        Two-factor authentication is not available yet
      </Button>

      <Separator className="my-4" />

      <div className="space-y-1.5">
        <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
          Active sessions
        </h3>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Manage devices logged into your account.
        </p>
      </div>

      <div className="space-y-3">
        {isLoadingSessions ? (
          <div
            className="p-4 rounded-lg flex items-center gap-3"
            style={{
              background: 'var(--ds-surface)',
              border: '1px solid var(--ds-border)',
              color: 'var(--ds-text-2)',
            }}
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Loading active sessions…</span>
          </div>
        ) : sessions.length === 0 ? (
          <div
            className="p-4 rounded-lg text-sm"
            style={{
              background: 'var(--ds-surface)',
              border: '1px solid var(--ds-border)',
              color: 'var(--ds-text-2)',
            }}
          >
            No active sessions were returned.
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="p-4 rounded-lg"
              style={{
                background: 'var(--ds-surface)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center"
                    style={{
                      background: 'var(--ds-accent-muted)',
                      color: 'var(--ds-accent-text)',
                    }}
                  >
                    <Shield className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="font-medium" style={{ color: 'var(--ds-text)' }}>
                      {session.current ? 'Current session' : 'Signed-in session'}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
                      Signed in: {formatSessionDate(session.createdAt)}
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
                      Expires: {formatSessionDate(session.expiresAt)}
                    </p>
                  </div>
                </div>

                {session.current && (
                  <Badge
                    variant="outline"
                    className="shrink-0"
                    style={{
                      background: 'var(--ds-green-muted)',
                      color: 'var(--ds-green-text)',
                    }}
                  >
                    This device
                  </Badge>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {otherSessionCount > 0 && (
        <>
          <Button
            type="button"
            variant="ghost"
            className="w-full sm:w-auto"
            style={{ color: 'var(--ds-red-text)' }}
            onClick={() => setRevokeDialogOpen(true)}
            disabled={isLoadingSessions || isRevokingSessions}
          >
            Sign out of all other sessions ({otherSessionCount})
          </Button>

          <Dialog open={revokeDialogOpen} onOpenChange={(open) => {
            if (!isRevokingSessions) setRevokeDialogOpen(open);
          }}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Sign out other sessions?</DialogTitle>
                <DialogDescription>
                  This will revoke {otherSessionCount === 1 ? 'the other active session' : `all ${otherSessionCount} other active sessions`}.
                  You will remain signed in on this device.
                </DialogDescription>
              </DialogHeader>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRevokeDialogOpen(false)}
                  disabled={isRevokingSessions}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleRevokeOtherSessions}
                  disabled={isRevokingSessions}
                  style={{ background: 'var(--ds-red-text)', color: '#fff' }}
                >
                  {isRevokingSessions ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Signing out…
                    </>
                  ) : (
                    'Sign out other sessions'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
