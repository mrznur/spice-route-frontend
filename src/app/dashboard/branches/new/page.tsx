
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useCreateBranch } from '@/hooks/useBranches';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import { BranchForm, BranchFormData } from '@/components/forms/BranchForm';
import { FormShell } from '@/components/ui/form-shell';
import { AxiosError } from 'axios';
import { ApiError } from '@/types';

export default function NewBranchPage() {
  const router = useRouter();
  const createBranch = useCreateBranch();
  const { data: subscription, isLoading } = useSubscription();

  const branchLimit = subscription?.plan.maxBranches ?? null;
  const activeBranches = subscription?.usage.activeBranches ?? 0;
  const branchLimitReached =
    branchLimit !== null &&
    subscription !== undefined &&
    activeBranches >= branchLimit;

  async function handleSubmit(data: BranchFormData) {
    try {
      await createBranch.mutateAsync(data);
      toast.success('Branch created');
      router.push('/dashboard/branches');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to create branch');
    }
  }

  if (isLoading) {
    return (
      <FormShell
        backHref="/dashboard/branches"
        backLabel="Branches"
        title="New Branch"
        subtitle="Checking your subscription limits..."
      >
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Please wait.
        </p>
      </FormShell>
    );
  }

  if (branchLimitReached) {
    return (
      <FormShell
        backHref="/dashboard/branches"
        backLabel="Branches"
        title="Branch limit reached"
        subtitle="Your current plan does not allow another active branch."
      >
        <div className="space-y-3">
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
            Your {subscription.plan.name} plan allows {branchLimit} active branches.
            You currently have {activeBranches}. Upgrade your plan to create another branch.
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
    <FormShell backHref="/dashboard/branches" backLabel="Branches" title="New Branch" subtitle="Add a new location to your restaurant network.">
      <BranchForm onSubmit={handleSubmit} submitLabel="Create Branch" />
      {createBranch.isError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border p-3 text-sm"
          style={{
            borderColor: 'var(--ds-red-text)',
            background: 'var(--ds-red-muted)',
            color: 'var(--ds-text)',
          }}
        >
          {createBranch.error instanceof AxiosError
            ? createBranch.error.response?.data?.error || 'The branch could not be created. Please try again.'
            : createBranch.error.message || 'The branch could not be created. Please try again.'}
        </div>
      )}
    </FormShell>
  );
}
