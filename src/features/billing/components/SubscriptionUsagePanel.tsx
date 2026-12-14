'use client';

import { useRouter } from 'next/navigation';
import { AlertTriangle, TrendingUp, ArrowRight } from 'lucide-react';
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

  const resources = [
    { used: usage.activeBranches, limit: plan.maxBranches },
    { used: usage.activeTables, limit: plan.maxTables },
    { used: usage.activeManagers, limit: plan.maxManagers },
  ];

  const finitePercentages = resources
    .filter((resource) => resource.limit !== null)
    .map(({ used, limit }) =>
      limit! > 0
        ? Math.min((used / limit!) * 100, 100)
        : used > 0
          ? 100
          : 0
    );

  const highestUsage = finitePercentages.length
    ? Math.max(...finitePercentages)
    : 0;

  const showUsageNotice = highestUsage >= 50;
  const showUpgradePrompt = highestUsage >= 80 && canManagePlan;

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

      {showUsageNotice && (
        <div
          className="flex flex-wrap items-start gap-2.5 rounded-md px-3 py-2.5"
          style={{
            background: showUpgradePrompt
              ? 'var(--ds-accent-muted)'
              : 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          {showUpgradePrompt ? (
            <AlertTriangle
              className="h-4 w-4 mt-0.5 flex-shrink-0"
              style={{ color: 'var(--ds-amber)' }}
            />
          ) : (
            <TrendingUp
              className="h-4 w-4 mt-0.5 flex-shrink-0"
              style={{ color: 'var(--ds-accent-bright)' }}
            />
          )}

          <div className="min-w-0 flex-1">
            <p
              className="text-xs font-semibold"
              style={{ color: 'var(--ds-text)' }}
            >
              {showUpgradePrompt
                ? 'You are approaching a plan limit'
                : 'Resource usage is growing'}
            </p>
            <p
              className="text-[11px] mt-0.5"
              style={{ color: 'var(--ds-text-2)' }}
            >
              {showUpgradePrompt
                ? `At least one resource has reached ${Math.round(highestUsage)}% of its available limit. Consider upgrading to avoid interruptions.`
                : `At least one resource has reached ${Math.round(highestUsage)}% of its available limit.`}
            </p>
          </div>

          {showUpgradePrompt && (
            <button
              type="button"
              onClick={() => router.push('/dashboard/subscription')}
              className="flex w-fit flex-shrink-0 items-center gap-1 text-[11px] font-semibold transition-opacity hover:opacity-80 sm:self-center"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              Upgrade <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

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
