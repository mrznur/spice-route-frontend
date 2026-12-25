'use client';

import { use, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  Download,
  FileDown,
  Plus,
  RefreshCw,
  Search,
  QrCode,
  Pencil,
  Layers,
  LockKeyhole,
} from 'lucide-react';

import { useTables, downloadQrPng, downloadBranchQrPdf, tablesKey } from '@/hooks/useTables';
import api from '@/lib/api';
import { useBranches } from '@/hooks/useBranches';
import { useSubscription } from '@/features/billing/hooks/useSubscription';
import { Input } from '@/components/ui/input';
import {
  DsTable,
  DsThead,
  DsTh,
  DsTbody,
  DsTr,
  DsTd,
} from '@/components/ui/ds-table';

import type { TableResponse } from '@/types';

type StatusFilter = 'all' | 'active' | 'inactive';

export default function TablesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: branchId } = use(params);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [downloadingTableId, setDownloadingTableId] = useState<string | null>(
    null,
  );
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const {
    data: tables = [],
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useTables(branchId, 10000);

  const { data: branches } = useBranches();
  const { data: subscription } = useSubscription();
  const queryClient = useQueryClient();
  const closeSession = useMutation({
    mutationFn: async (sessionId: string) =>
      api.post(`/api/branches/${branchId}/dining-sessions/${sessionId}/close`),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: tablesKey(branchId) });
      toast.success('Dining session closed. The next QR scan will start a new session.');
    },
    onError: () => toast.error('Could not close this dining session.'),
  });

  const branch = branches?.find((item) => item.id === branchId);
  const branchName = branch?.name ?? 'Branch';

  const tableLimit = subscription?.plan.maxTables ?? null;
  const activeTableCount = subscription?.usage.activeTables ?? 0;

  const filteredTables = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return tables
      .filter((table) => {
        const matchesSearch = table.label
          .toLowerCase()
          .includes(normalizedSearch);

        const matchesStatus =
          statusFilter === 'all' ||
          (statusFilter === 'active' && table.active) ||
          (statusFilter === 'inactive' && !table.active);

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.label.localeCompare(b.label, undefined, {
        numeric: true,
        sensitivity: 'base',
      }));
  }, [tables, search, statusFilter]);

  const activeCount = tables.filter((table) => table.active).length;
  const inactiveCount = tables.length - activeCount;
  const occupiedCount = tables.filter((table) => table.active && table.activeSessionId).length;
  const availableCount = activeCount - occupiedCount;

  async function handleDownloadQr(table: TableResponse) {
    setDownloadingTableId(table.id);

    try {
      await downloadQrPng(table.id, table.label);
      toast.success(`${table.label} QR code downloaded`);
    } catch {
      toast.error(`Failed to download ${table.label} QR code`);
    } finally {
      setDownloadingTableId(null);
    }
  }

  async function handleDownloadPdf() {
    setDownloadingPdf(true);

    try {
      await downloadBranchQrPdf(branchId, branchName);
      toast.success('Branch QR codes PDF downloaded');
    } catch {
      toast.error('Failed to download branch QR codes');
    } finally {
      setDownloadingPdf(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div
            className="mb-2 flex items-center gap-2 text-sm"
            style={{ color: 'var(--ds-text-2)' }}
          >
            <Link
              href="/dashboard/branches"
              className="hover:underline"
            >
              Branches
            </Link>
            <span>/</span>
            <span>{branchName}</span>
          </div>

          <h1
            className="text-2xl font-semibold tracking-tight"
            style={{ color: 'var(--ds-text)' }}
          >
            Tables & QR codes
          </h1>

          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--ds-text-2)' }}
          >
            Manage your tables and download their permanent QR codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf || tables.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
              background: 'var(--ds-surface)',
            }}
          >
            <FileDown className="h-4 w-4" />
            {downloadingPdf ? 'Preparing PDF…' : 'Download all QR'}
          </button>

          <Link
            href={`/dashboard/branches/${branchId}/tables/bulk`}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
            style={{
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
              background: 'var(--ds-surface)',
            }}
          >
            <Layers className="h-4 w-4" />
            Bulk create
          </Link>

          <Link
            href={`/dashboard/branches/${branchId}/tables/new`}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
            style={{
              background: 'var(--ds-accent)',
              color: 'var(--ds-cream)',
            }}
          >
            <Plus className="h-4 w-4" />
            Add table
          </Link>
        </div>
      </div>

      {/* Subscription usage */}
      <div
        className="rounded-xl border p-4"
        style={{
          borderColor: 'var(--ds-border)',
          background: 'var(--ds-surface)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--ds-text)' }}
            >
              Active tables
            </p>
            <p
              className="mt-1 text-xs"
              style={{ color: 'var(--ds-text-2)' }}
            >
              {tableLimit === null
                ? `${activeTableCount} active tables`
                : `${activeTableCount} of ${tableLimit} allowed tables in use`}
            </p>
          </div>

          <div
            className="text-sm font-semibold tabular-nums"
            style={{ color: 'var(--ds-text)' }}
          >
            {tableLimit === null
              ? activeTableCount
              : `${activeTableCount} / ${tableLimit}`}
          </div>
        </div>

        {tableLimit !== null && (
          <div
            className="mt-3 h-2 overflow-hidden rounded-full"
            style={{ background: 'var(--ds-border)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(
                  100,
                  tableLimit > 0
                    ? (activeTableCount / tableLimit) * 100
                    : 0,
                )}%`,
                background: 'var(--ds-accent)',
              }}
            />
          </div>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard label="Total tables" value={tables.length} />
        <SummaryCard label="Active" value={activeCount} />
        <SummaryCard label="Available now" value={availableCount} />
        <SummaryCard label="Occupied" value={occupiedCount} />
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--ds-text-3)' }}
          />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tables..."
            className="pl-9"
            aria-label="Search tables"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as StatusFilter)
          }
          aria-label="Filter tables by status"
          className="h-10 rounded-lg border px-3 text-sm outline-none"
          style={{
            borderColor: 'var(--ds-border)',
            background: 'var(--ds-surface)',
            color: 'var(--ds-text)',
          }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:opacity-50"
          style={{
            borderColor: 'var(--ds-border)',
            background: 'var(--ds-surface)',
            color: 'var(--ds-text)',
          }}
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
          />
          Refresh
        </button>
      </div>

      {/* Table listing */}
      {isLoading ? (
        <div
          className="rounded-xl border p-10 text-center text-sm"
          style={{
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text-2)',
            background: 'var(--ds-surface)',
          }}
        >
          Loading tables...
        </div>
      ) : isError ? (
        <div
          className="rounded-xl border p-8 text-center"
          style={{
            borderColor: 'var(--ds-border)',
            background: 'var(--ds-surface)',
          }}
        >
          <p
            className="text-sm font-medium"
            style={{ color: 'var(--ds-red-text)' }}
          >
            Unable to load tables.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-3 text-sm font-medium hover:underline"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Try again
          </button>
        </div>
      ) : filteredTables.length === 0 ? (
        <div
          className="rounded-xl border px-6 py-12 text-center"
          style={{
            borderColor: 'var(--ds-border)',
            background: 'var(--ds-surface)',
          }}
        >
          <QrCode
            className="mx-auto h-9 w-9"
            style={{ color: 'var(--ds-text-3)' }}
          />

          <h2
            className="mt-3 text-base font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            {tables.length === 0
              ? 'No tables yet'
              : 'No matching tables'}
          </h2>

          <p
            className="mt-1 text-sm"
            style={{ color: 'var(--ds-text-2)' }}
          >
            {tables.length === 0
              ? 'Create your first table to generate its permanent QR code.'
              : 'Try changing your search or status filter.'}
          </p>

          {tables.length === 0 && (
            <Link
              href={`/dashboard/branches/${branchId}/tables/new`}
              className="mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium"
              style={{
                background: 'var(--ds-accent)',
                color: 'var(--ds-cream)',
              }}
            >
              <Plus className="h-4 w-4" />
              Create first table
            </Link>
          )}
        </div>
      ) : (
        <DsTable>
          <DsThead>
            <tr>
              <DsTh>Table</DsTh>
              <DsTh>Table status</DsTh>
              <DsTh>Dining session</DsTh>
              <DsTh>Created</DsTh>
              <DsTh right>Actions</DsTh>
            </tr>
          </DsThead>

          <DsTbody>
            {filteredTables.map((table) => (
              <DsTr key={table.id}>
                <DsTd>
                  <span
                    className="font-medium"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    {table.label}
                  </span>
                </DsTd>

                <DsTd>
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                    style={
                      table.active
                        ? {
                            background: 'var(--ds-green-muted)',
                            color: 'var(--ds-green-text)',
                          }
                        : {
                            background: 'var(--ds-surface-2)',
                            color: 'var(--ds-text-2)',
                          }
                    }
                  >
                    {table.active ? 'Active' : 'Inactive'}
                  </span>
                </DsTd>

                <DsTd>
                  <div className="space-y-1">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
                      style={
                        !table.active
                          ? { background: 'var(--ds-surface-2)', color: 'var(--ds-text-2)' }
                          : table.activeSessionId
                            ? { background: 'var(--ds-amber-muted, #fff4d6)', color: 'var(--ds-amber-text, #8a5a00)' }
                            : { background: 'var(--ds-green-muted)', color: 'var(--ds-green-text)' }
                      }
                    >
                      {!table.active ? 'Unavailable' : table.activeSessionId ? 'Occupied' : 'Available'}
                    </span>
                    {table.orderStatus && (
                      <p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>
                        {table.orderNumber} · {table.orderStatus.replace('_', ' ')}
                      </p>
                    )}
                    {table.activeSessionId && !table.orderStatus && (
                      <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Session open · awaiting order</p>
                    )}
                  </div>
                </DsTd>

                <DsTd muted>
                  {table.createdAt
                    ? new Date(table.createdAt).toLocaleDateString()
                    : '—'}
                </DsTd>

                <DsTd right>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => void handleDownloadQr(table)}
                      disabled={
                        !table.active ||
                        downloadingTableId === table.id
                      }
                      title={
                        table.active
                          ? 'Download QR code'
                          : 'Inactive table QR download unavailable'
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        borderColor: 'var(--ds-border)',
                        color: 'var(--ds-text)',
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloadingTableId === table.id
                        ? 'Downloading…'
                        : 'QR PNG'}
                    </button>

                    {table.activeSessionId && (
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Close the dining session for ${table.label}? Its current QR page becomes read-only; the next scan starts a new session.`)) {
                            closeSession.mutate(table.activeSessionId!);
                          }
                        }}
                        disabled={closeSession.isPending}
                        className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
                        style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}
                      >
                        <LockKeyhole className="h-3.5 w-3.5" />
                        Close session
                      </button>
                    )}
                    <Link
                      href={`/dashboard/branches/${branchId}/tables/${table.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium"
                      style={{
                        borderColor: 'var(--ds-border)',
                        color: 'var(--ds-text)',
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  </div>
                </DsTd>
              </DsTr>
            ))}
          </DsTbody>
        </DsTable>
      )}

      <div
        className="flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ color: 'var(--ds-text-3)' }}
      >
        <span>
          Showing {filteredTables.length} of {tables.length} tables
        </span>
        <span>
          {availableCount} available · {occupiedCount} occupied · {inactiveCount} unavailable
        </span>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div
      className="rounded-xl border p-4"
      style={{
        borderColor: 'var(--ds-border)',
        background: 'var(--ds-surface)',
      }}
    >
      <p className="text-xs" style={{ color: 'var(--ds-text-2)' }}>
        {label}
      </p>
      <p
        className="mt-1 text-2xl font-semibold tabular-nums"
        style={{ color: 'var(--ds-text)' }}
      >
        {value}
      </p>
    </div>
  );
}
