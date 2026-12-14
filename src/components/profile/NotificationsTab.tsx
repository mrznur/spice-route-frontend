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
  register,
  handleSubmit,
  isSubmitting,
  isSaving,
  watch,
}: {
  register: ReturnType<typeof useForm<NotificationFormData>>['register'];
  handleSubmit: (e: React.BaseSyntheticEvent) => Promise<void>;
  isSubmitting: boolean;
  isSaving: boolean;
  watch: ReturnType<typeof useForm<NotificationFormData>>['watch'];
}) {
  const emailNotifications = watch('emailNotifications');
  const pushNotifications = watch('pushNotifications');

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Email notifications</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Receive updates via email</p>
        </div>
        <Switch
          checked={emailNotifications}
          onCheckedChange={(checked) => register('emailNotifications').onChange({ target: { checked } })}
          disabled={isSaving}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Push notifications</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Browser notifications for real-time alerts</p>
        </div>
        <Switch
          checked={pushNotifications}
          onCheckedChange={(checked) => register('pushNotifications').onChange({ target: { checked } })}
          disabled={isSaving}
        />
      </div>

      <Separator className="my-4" />

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Weekly reports</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Summary of feedback and ratings every Monday</p>
        </div>
        <Switch
          checked={watch('weeklyReports')}
          onCheckedChange={(checked) => register('weeklyReports').onChange({ target: { checked } })}
          disabled={isSaving}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium" style={{ color: 'var(--ds-text)' }}>Marketing emails</p>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>Product updates, tips, and occasional offers</p>
        </div>
        <Switch
          checked={watch('marketingEmails')}
          onCheckedChange={(checked) => register('marketingEmails').onChange({ target: { checked } })}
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
