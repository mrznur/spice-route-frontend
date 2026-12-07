'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCreateManager } from '@/hooks/useManagers';
import { useBranches } from '@/hooks/useBranches';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import { useAuth } from '@/lib/auth';
import { ManagerForm, CreateManagerFormData } from '@/components/forms/ManagerForm';
import { FormShell } from '@/components/ui/form-shell';
import { AxiosError } from 'axios';
import { ApiError } from '@/types';

export default function NewManagerPage() {
  const router = useRouter();
  const { isOwner } = useAuth();
  const createManager = useCreateManager();
  const { data: branches = [], isLoading: branchesLoading } = useBranches();
  const {
    data: subscription,
    isLoading: subscriptionLoading,
    isError: subscriptionError,
  } = useSubscription();

  const managerLimit = subscription?.plan.maxManagers ?? null;
  const activeManagers = subscription?.usage.activeManagers ?? 0;
  const managerLimitReached =
    subscription !== undefined &&
    managerLimit !== null &&
    activeManagers >= managerLimit;

  async function handleSubmit(data: CreateManagerFormData) {
    try {
      await createManager.mutateAsync(data);
      toast.success('Manager created');
      router.push('/dashboard/managers');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      const apiError = axiosErr.response?.data;
      if (apiError?.errors) {
        toast.error(Object.values(apiError.errors).join(', '));
      } else {
        toast.error(apiError?.error || 'Failed to create manager');
      }
    }
  }

  if (!isOwner) {
    return (
      <FormShell
        backHref="/dashboard/managers"
        backLabel="Team"
        title="Access restricted"
        subtitle="Only restaurant owners can add managers."
      >
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Contact your restaurant owner if you need another manager account.
        </p>
      </FormShell>
    );
  }

  if (subscriptionLoading) {
    return (
      <FormShell
        backHref="/dashboard/managers"
        backLabel="Team"
        title="New Manager"
        subtitle="Checking your subscription limits..."
      >
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Please wait.
        </p>
      </FormShell>
    );
  }

  if (subscriptionError || !subscription) {
    return (
      <FormShell
        backHref="/dashboard/managers"
        backLabel="Team"
        title="Subscription unavailable"
        subtitle="Manager creation is temporarily unavailable."
      >
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          We could not verify your manager allowance. Please return to the Team page and try again.
        </p>
      </FormShell>
    );
  }

  if (managerLimitReached) {
    return (
      <FormShell
        backHref="/dashboard/managers"
        backLabel="Team"
        title="Manager limit reached"
        subtitle="Your current plan does not allow another active manager."
      >
        <div className="space-y-3">
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
            Your {subscription.plan.name} plan allows {managerLimit} active managers.
            You currently have {activeManagers}. Upgrade your plan to add another manager.
          </p>
          <Link
            href="/dashboard/subscription"
            className="inline-flex items-center rounded px-3 py-2 text-sm font-medium"
            style={{ background: 'var(--ds-accent)', color: 'var(--ds-cream)' }}
          >
            Manage plan
          </Link>
        </div>
      </FormShell>
    );
  }

  return (
    <FormShell
      backHref="/dashboard/managers"
      backLabel="Team"
      title="New Manager"
      subtitle="Add a manager account and assign branch access."
    >
      <ManagerForm
        mode="create"
        branches={branches}
        branchesLoading={branchesLoading}
        onSubmit={handleSubmit}
      />
      {createManager.isError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border p-3 text-sm"
          style={{
            borderColor: 'var(--ds-red-text)',
            background: 'var(--ds-red-muted)',
            color: 'var(--ds-text)',
          }}
        >
          {createManager.error instanceof AxiosError
            ? createManager.error.response?.data?.error || 'The manager could not be created. Please try again.'
            : createManager.error.message || 'The manager could not be created. Please try again.'}
        </div>
      )}
    </FormShell>
  );
}
