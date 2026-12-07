
'use client';

import { useRouter } from 'next/navigation';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import { UsageMetric } from './UsageMetric';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

interface SubscriptionUsagePanelProps {
  compact?: boolean;
  canManagePlan: boolean;
}

export function SubscriptionUsagePanel({
  compact = false,
  canManagePlan,
}: SubscriptionUsagePanelProps) {
  const { data: subscription, isLoading, isError } = useSubscription();
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    );
  }

  if (isError || !subscription) {
    return null;
  }

  const { plan, usage } = subscription;

  return (
    <section
      className="mb-5 rounded-lg p-4 space-y-4"
      style={{
        background: 'var(--ds-elevated)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            Plan usage
          </h2>
          <p
            className="text-xs mt-1"
            style={{ color: 'var(--ds-text-3)' }}
          >
            {plan.name} · Current resource usage
          </p>
        </div>

        {!compact && canManagePlan && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => router.push('/dashboard/subscription')}
          >
            Manage plan
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <UsageMetric
          label="Branches"
          used={usage.activeBranches}
          limit={plan.maxBranches}
        />

        <UsageMetric
          label="Tables"
          used={usage.activeTables}
          limit={plan.maxTables}
        />

        <UsageMetric
          label="Managers"
          used={usage.activeManagers}
          limit={plan.maxManagers}
        />
      </div>
    </section>
  );
}
