'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock3, RefreshCw, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useBranches } from '@/hooks/useBranches';
import { PageHeader } from '@/components/ui/page-header';

type ReadyOrder = {
  id: string;
  orderNumber: string;
  tableLabel: string;
  status: string;
  createdAt: string;
  items: { name: string; quantity: number }[];
};

export default function WaiterPage() {
  const qc = useQueryClient();
  const branches = useBranches();
  const [branchId, setBranchId] = useState('');

  const orders = useQuery<ReadyOrder[]>({
    queryKey: ['waiter-orders', branchId],
    queryFn: async () => (await api.get(`/api/branches/${branchId}/waiter-orders`)).data,
    enabled: !!branchId,
    refetchInterval: 5000,
  });

  const served = useMutation({
    mutationFn: async (id: string) => (await api.patch(
      `/api/branches/${branchId}/waiter-orders/${id}/status`,
      { status: 'COMPLETED' },
    )).data,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['waiter-orders', branchId] }),
        qc.invalidateQueries({ queryKey: ['orders', branchId] }),
      ]);
      toast.success('Order marked as served.');
    },
    onError: () => toast.error('Could not mark this order as served.'),
  });

  return (
    <div className="dashboard-ops-page ops-page mx-auto w-full max-w-[1440px] space-y-6">
      <PageHeader title="Serving queue" subtitle="Ready orders waiting to be delivered to their tables." actions={
        <button type="button" onClick={() => void orders.refetch()} disabled={!branchId || orders.isFetching}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm disabled:opacity-50"
          style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }}>
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      } />
      <section className="ops-panel rounded-xl border p-5" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
        <label className="block text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
          Serving branch
          <select value={branchId} onChange={e => setBranchId(e.target.value)}
            className="mt-2 h-10 w-full max-w-sm rounded-md border px-3 text-sm"
            style={{ background: 'var(--ds-elevated)', borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }}>
            <option value="">Choose a branch</option>
            {(branches.data ?? []).map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
          </select>
        </label>
      </section>
      {!branchId ? (
        <div className="rounded-md border p-10 text-center text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}>Select your assigned branch to view ready orders.</div>
      ) : orders.isLoading ? (
        <div className="p-10 text-center text-sm">Loading ready orders…</div>
      ) : orders.isError ? (
        <div className="rounded-md border p-10 text-center text-sm text-red-600" style={{ borderColor: 'var(--ds-border)' }}>Could not load the serving queue.</div>
      ) : (orders.data ?? []).length === 0 ? (
        <div className="rounded-md border p-12 text-center" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
          <Utensils className="mx-auto h-9 w-9" style={{ color: 'var(--ds-text-3)' }} />
          <p className="mt-3 font-semibold" style={{ color: 'var(--ds-text)' }}>No orders waiting to be served</p>
          <p className="mt-1 text-sm" style={{ color: 'var(--ds-text-2)' }}>Kitchen-ready orders will appear here automatically.</p>
        </div>
      ) : (
        <div className="ops-card-grid grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(orders.data ?? []).map(order => (
            <article key={order.id} className="ops-card rounded-xl border p-5" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>{order.orderNumber}</p>
                  <h2 className="mt-1 text-2xl font-bold" style={{ color: 'var(--ds-text)' }}>{order.tableLabel}</h2>
                  <p className="mt-1 flex items-center gap-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
                    <Clock3 className="h-3 w-3" /> Order placed {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <span className="rounded-md px-2 py-1 text-xs font-semibold" style={{ background: order.status === 'READY' ? 'var(--ds-accent-muted)' : 'var(--ds-elevated)', color: order.status === 'READY' ? 'var(--ds-accent-text)' : 'var(--ds-text-2)' }}>{order.status === 'READY' ? 'READY' : order.status === 'PREPARING' ? 'IN KITCHEN' : 'NEW'}</span>
              </div>
              <div className="my-4 space-y-2 border-y py-3" style={{ borderColor: 'var(--ds-border)' }}>
                {order.items.map((item, index) => (
                  <p key={index} className="text-sm" style={{ color: 'var(--ds-text)' }}>
                    <strong className="mr-2 inline-flex min-w-7 justify-center rounded px-2 py-0.5" style={{ background: 'var(--ds-elevated)' }}>{item.quantity}×</strong>
                    {item.name}
                  </p>
                ))}
              </div>
              {order.status === 'READY' ? (
                <button type="button" disabled={served.isPending} onClick={() => served.mutate(order.id)}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold text-white disabled:opacity-50"
                  style={{ background: 'var(--ds-accent)' }}>
                  <CheckCircle2 className="h-4 w-4" /> Mark served
                </button>
              ) : (
                <p className="rounded-md px-3 py-2 text-xs font-medium" style={{ background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' }}>
                  {order.status === 'PREPARING' ? 'Kitchen is preparing this order.' : 'Waiting for the kitchen to start this order.'}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
