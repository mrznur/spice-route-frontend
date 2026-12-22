'use client';

import { use } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useBulkCreateTables } from '@/hooks/useTables';
import { useBranches } from '@/hooks/useBranches';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import {
  BulkTableForm,
  BulkTableFormData,
} from '@/components/forms/BulkTableForm';
import { FormShell } from '@/components/ui/form-shell';
import { AxiosError } from 'axios';
import { ApiError, BulkTablesResponse } from '@/types';

export default function BulkTablesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: branchId } = use(params);

  const bulkCreate = useBulkCreateTables(branchId);
  const { data: branches } = useBranches();

  const {
    data: subscription,
    isLoading: subscriptionLoading,
    isError: subscriptionError,
  } = useSubscription();

  const branch = branches?.find((b) => b.id === branchId);

  const tableLimit = subscription?.plan.maxTables ?? null;
  const activeTableCount = subscription?.usage.activeTables ?? 0;

  const remainingTables =
    tableLimit === null
      ? 100
      : Math.max(0, tableLimit - activeTableCount);

  const maxBulkCount = Math.min(100, remainingTables);

  async function handleSubmit(
    data: BulkTableFormData,
  ): Promise<BulkTablesResponse> {
    try {
      const result = await bulkCreate.mutateAsync(data);
      toast.success(`Created ${result.created.length} tables`);
      return result;
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(
        axiosErr.response?.data?.error || 'Failed to create tables',
      );
      throw err;
    }
  }

  return (
    <FormShell
      backHref={`/dashboard/branches/${branchId}/tables`}
      backLabel={branch ? branch.name : 'Tables'}
      title="Bulk Add Tables"
      subtitle="Create multiple tables at once. Labels that already exist are skipped."
    >
      {subscriptionLoading && (
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Checking your subscription and remaining table allowance...
        </p>
      )}

      {subscriptionError && (
        <div className="space-y-3">
          <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
            Unable to verify your subscription. Please try again before
            creating tables.
          </p>
          <Link
            href={`/dashboard/branches/${branchId}/tables`}
            className="text-sm font-medium hover:underline"
            style={{ color: 'var(--ds-accent)' }}
          >
            Back to Tables
          </Link>
        </div>
      )}

      {!subscriptionLoading &&
        !subscriptionError &&
        subscription &&
        maxBulkCount === 0 && (
          <div className="space-y-3">
            <div
              className="rounded-lg border p-4 space-y-2"
              style={{
                borderColor: 'var(--ds-border-2)',
                background: 'var(--ds-surface)',
              }}
            >
              <p
                className="text-sm font-semibold"
                style={{ color: 'var(--ds-text)' }}
              >
                Table limit reached
              </p>

              <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
                Your plan allows {tableLimit} active tables. Your restaurant
                currently has {activeTableCount}. Upgrade your plan to create
                additional tables.
              </p>
            </div>

            <Link
              href="/dashboard/subscription"
              className="inline-flex items-center rounded px-4 py-2 text-sm font-medium"
              style={{
                background: 'var(--ds-accent)',
                color: 'var(--ds-cream)',
              }}
            >
              Manage Plan
            </Link>

            <Link
              href={`/dashboard/branches/${branchId}/tables`}
              className="block text-sm hover:underline"
              style={{ color: 'var(--ds-text-2)' }}
            >
              Back to Tables
            </Link>
          </div>
        )}

      {!subscriptionLoading &&
        !subscriptionError &&
        subscription &&
        maxBulkCount > 0 && (
          <div className="space-y-4">
            <div
              className="rounded-lg border p-3"
              style={{
                borderColor: 'var(--ds-border-2)',
                background: 'var(--ds-surface)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
                Active tables: {activeTableCount}
                {tableLimit !== null ? ` / ${tableLimit}` : ' / Unlimited'}
              </p>
              <p
                className="text-sm font-medium mt-1"
                style={{ color: 'var(--ds-text)' }}
              >
                You can create up to {maxBulkCount} table
                {maxBulkCount !== 1 ? 's' : ''} in this batch.
              </p>
            </div>

            <BulkTableForm
              key={maxBulkCount}
              maxCount={maxBulkCount}
              onSubmit={handleSubmit}
            />
          </div>
        )}
    </FormShell>
  );
}
