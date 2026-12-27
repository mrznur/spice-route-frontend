'use client';

import type {
  NotificationFormData,
} from '@/components/profile/types';
import { useForm } from 'react-hook-form';
import {Loader2} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

export default function NotificationsTab({
  setValue,
  handleSubmit,
  isSubmitting,
  isSaving,
  watch,
}: {
  setValue: ReturnType<typeof useForm<NotificationFormData>>['setValue'];
  handleSubmit: (e: React.BaseSyntheticEvent) => Promise<void>;
  isSubmitting: boolean;
  isSaving: boolean;
  watch: ReturnType<typeof useForm<NotificationFormData>>['watch'];
}) {
  const emailNotifications = watch('emailNotifications');
  const pushNotifications = watch('pushNotifications');

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <p className="text-xs leading-5" style={{ color: 'var(--ds-text-3)' }}>
        Your preferences are saved to your account. Email and browser notification delivery are not enabled by these settings yet.
      </p>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Email notifications</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Saved preference; notification email delivery is not active yet</p>
        </div>
        <Switch
          checked={emailNotifications}
          onCheckedChange={(checked) => setValue('emailNotifications', checked, { shouldDirty: true })}
          disabled={isSaving}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Push notifications</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Saved preference; browser push delivery is not active yet</p>
        </div>
        <Switch
          checked={pushNotifications}
          onCheckedChange={(checked) => setValue('pushNotifications', checked, { shouldDirty: true })}
          disabled={isSaving}
        />
      </div>

      <Separator className="my-4" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Weekly reports</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Saved preference for a future weekly summary email</p>
        </div>
        <Switch
          checked={watch('weeklyReports')}
          onCheckedChange={(checked) => setValue('weeklyReports', checked, { shouldDirty: true })}
          disabled={isSaving}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Marketing emails</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Saved preference; marketing email campaigns are not active yet</p>
        </div>
        <Switch
          checked={watch('marketingEmails')}
          onCheckedChange={(checked) => setValue('marketingEmails', checked, { shouldDirty: true })}
          disabled={isSaving}
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto" style={{ background: 'var(--ds-accent)', color: '#fff' }}>
        {isSaving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Saving…
          </>
        ) : (
          'Save preferences'
        )}
      </Button>
    </form>
  );
}
