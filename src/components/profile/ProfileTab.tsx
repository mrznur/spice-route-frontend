'use client';

import type {
  ExtendedUser,
  ProfileFormData,
} from '@/components/profile/types';
import { useForm } from 'react-hook-form';
import {Loader2} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function ProfileTab({
  user,
  register,
  handleSubmit,
  errors,
  isSubmitting,
  isSaving,
}: {
  user: ExtendedUser;
  register: ReturnType<typeof useForm<ProfileFormData>>['register'];
  handleSubmit: (e: React.BaseSyntheticEvent) => Promise<void>;
  errors: Record<string, { message?: string }>;
  isSubmitting: boolean;
  isSaving: boolean;
}) {
  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="space-y-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input
          id="name"
          {...register('name')}
          aria-invalid={!!errors.name}
          className={errors.name ? 'border-[var(--ds-red)]' : ''}
          disabled={isSaving}
        />
        {errors.name && <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          type="email"
          {...register('email')}
          readOnly
          aria-invalid={!!errors.email}
          className="bg-[var(--ds-elevated)]"
          disabled={isSaving}
        />
        {errors.email && <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>{errors.email.message}</p>}
        <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Email address cannot be changed here; a verified email-change flow is not available yet.</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="phone">Phone number</Label>
        <Input
          id="phone"
          type="tel"
          placeholder="+880 1XXXXXXXXX"
          {...register('phone')}
          aria-invalid={!!errors.phone}
          className={errors.phone ? 'border-[var(--ds-red)]' : ''}
          disabled={isSaving}
        />
        {errors.phone && <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>{errors.phone.message}</p>}
      </div>

      <Separator className="my-4" />

      <div className="space-y-1.5">
        <Label>Role</Label>
        <div className="flex items-center gap-2">
          <Badge variant="outline" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>
            {user.role}
          </Badge>
          <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Assigned by system</span>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Account status</Label>
        <div className="flex items-center gap-2">
          <Badge
            variant={user.active === undefined ? 'outline' : user.active ? 'default' : 'destructive'}
            style={user.active === undefined
              ? { background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }
              : user.active
                ? { background: 'var(--ds-green-muted)', color: 'var(--ds-green-text)' }
                : { background: 'var(--ds-red-muted)', color: 'var(--ds-red-text)' }}
          >
            {user.active === undefined ? 'Unavailable' : user.active ? 'Active' : 'Inactive'}
          </Badge>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Member since</Label>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'}
        </p>
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto" style={{ background: 'var(--ds-accent)', color: '#fff' }}>
        {isSaving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Saving…
          </>
        ) : (
          'Save changes'
        )}
      </Button>
    </form>
  );
}
