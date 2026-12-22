'use client';

import { use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AxiosError } from 'axios';
import { useCreateTable } from '@/hooks/useTables';
import { useBranches } from '@/hooks/useBranches';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import { TableForm, TableFormData } from '@/components/forms/TableForm';
import { FormShell } from '@/components/ui/form-shell';
import { ApiError } from '@/types';

export default function NewTablePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: branchId } = use(params);
  const router = useRouter();
  const { data: branches } = useBranches();
  const branch = branches?.find((b) => b.id === branchId);
  const createTable = useCreateTable(branchId);

  const {
    data: subscription,
    isLoading: subscriptionLoading,
    isError: subscriptionError,
  } = useSubscription();

  const tableLimit = subscription?.plan.maxTables ?? null;
  const activeTableCount = subscription?.usage.activeTables ?? 0;
  const tableLimitReached =
    subscription !== undefined &&
    tableLimit !== null &&
    activeTableCount >= tableLimit;

  async function handleSubmit(data: TableFormData) {
    try {
      await createTable.mutateAsync(data);
      toast.success('Table created');
      router.push(`/dashboard/branches/${branchId}/tables`);
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(
        axiosErr.response?.data?.error || 'Failed to create table',
      );
    }
  }

  return (
    <FormShell
      backHref={`/dashboard/branches/${branchId}/tables`}
      backLabel={branch ? branch.name : 'Tables'}
      title="New Table"
      subtitle="Add a table to generate a QR code."
    >
      {subscriptionLoading && (
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Checking your subscription and table limit...
        </p>
      )}

      {subscriptionError && (
        <div className="space-y-3">
          <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
            Unable to verify your subscription. Please try again before
            creating a table.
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

      {!subscriptionLoading && !subscriptionError && tableLimitReached && (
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
              Your {subscription.plan.name} plan allows {tableLimit} active
              tables. Your restaurant currently has {activeTableCount}.
              Upgrade your plan to create additional tables.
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

      {!subscriptionLoading && !subscriptionError && subscription && !tableLimitReached && (
        <>
          <TableForm
            onSubmit={handleSubmit}
            submitLabel="Create Table"
          />

          {createTable.isError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border p-3 text-sm"
              style={{
                borderColor: 'var(--ds-red-text)',
                background: 'var(--ds-red-muted)',
                color: 'var(--ds-text)',
              }}
            >
              {createTable.error instanceof AxiosError
                ? createTable.error.response?.data?.error ||
                  'The table could not be created. Please try again.'
                : createTable.error.message ||
                  'The table could not be created. Please try again.'}
            </div>
          )}
        </>
      )}
    </FormShell>
  );
}
