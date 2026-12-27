'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChefHat, Clock3, RefreshCw, Utensils } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useBranches } from '@/hooks/useBranches';
import { PageHeader } from '@/components/ui/page-header';

type KitchenOrder = {
  id: string;
  orderNumber: string;
  status: string;
  tableLabel: string;
  createdAt: string;
  items: { id: string; name: string; quantity: number; specialInstructions: string | null; preparationStatus: string }[];
};

const nextStatus: Record<string, { label: string; status: string }> = {
  RECEIVED: { label: 'Start cooking', status: 'PREPARING' },
};

export default function KitchenPage() {
  const qc = useQueryClient();
  const branches = useBranches();
  const [branchId, setBranchId] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const orders = useQuery<KitchenOrder[]>({
    queryKey: ['kitchen-orders', branchId],
    queryFn: async () => (await api.get(`/api/branches/${branchId}/kitchen-orders`)).data,
    enabled: !!branchId,
    refetchInterval: 5000,
  });

  const update = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      (await api.patch(`/api/branches/${branchId}/kitchen-orders/${id}/status`, { status })).data,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['kitchen-orders', branchId] }),
        qc.invalidateQueries({ queryKey: ['orders', branchId] }),
      ]);
      toast.success('Order status updated.');
    },
    onError: () => toast.error('Could not update order status.'),
  });

  const readyItem = useMutation({
    mutationFn: async ({ orderId, itemId }: { orderId: string; itemId: string }) =>
      (await api.patch(`/api/branches/${branchId}/kitchen-orders/${orderId}/items/${itemId}/ready`)).data,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['kitchen-orders', branchId] });
      await qc.invalidateQueries({ queryKey: ['orders', branchId] });
      toast.success('Item marked ready.');
    },
    onError: () => toast.error('Could not update item readiness.'),
  });

  const activeOrders = (orders.data ?? [])
    .filter((order) => ['RECEIVED', 'PREPARING'].includes(order.status))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  return (
    <div className="dashboard-ops-page ops-page mx-auto w-full max-w-[1440px] space-y-6">
      <PageHeader
        title="Kitchen display"
        subtitle="A focused live queue for new orders and food preparation."
        actions={
          <button
            type="button"
            onClick={() => void orders.refetch()}
            disabled={!branchId || orders.isFetching}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm disabled:opacity-50"
            style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        }
      />

      <section className="ops-panel rounded-xl border p-5" style={{ background: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}>
        <label className="block text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
          Kitchen branch
          <select
            value={branchId}
            onChange={(event) => setBranchId(event.target.value)}
            className="mt-2 h-10 w-full max-w-sm rounded-md border px-3 text-sm"
            style={{ background: 'var(--ds-elevated)', borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }}
          >
            <option value="">Choose a branch</option>
            {(branches.data ?? []).map((branch) => (
              <option key={branch.id} value={branch.id}>{branch.name}</option>
            ))}
          </select>
        </label>
      </section>

      {branchId && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--ds-text)' }}>Active kitchen queue</h2>
            <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Automatically refreshes every 5 seconds.</p>
          </div>
          <div className="flex gap-3 text-xs">
            <span style={{ color: 'var(--ds-amber-text, #8a5a00)' }}>New: {activeOrders.filter((order) => order.status === 'RECEIVED').length}</span>
            <span style={{ color: 'var(--ds-accent-text)' }}>Preparing: {activeOrders.filter((order) => order.status === 'PREPARING').length}</span>
          </div>
        </div>
      )}

      {!branchId ? (
        <div className="rounded-md border p-10 text-center text-sm" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-2)' }}>Select a branch to open its kitchen queue.</div>
      ) : orders.isLoading ? (
        <div className="p-10 text-center text-sm" style={{ color: 'var(--ds-text-2)' }}>Loading kitchen orders…</div>
      ) : orders.isError ? (
        <div className="rounded-md border p-10 text-center text-sm text-red-600" style={{ borderColor: 'var(--ds-border)' }}>Could not load kitchen orders. Refresh to try again.</div>
      ) : activeOrders.length === 0 ? (
        <div className="rounded-md border p-12 text-center" style={{ borderColor: 'var(--ds-border)', background: 'var(--ds-surface)' }}>
          <ChefHat className="mx-auto h-9 w-9" style={{ color: 'var(--ds-text-3)' }} />
          <p className="mt-3 font-semibold" style={{ color: 'var(--ds-text)' }}>Kitchen is clear</p>
          <p className="mt-1 text-sm" style={{ color: 'var(--ds-text-2)' }}>New orders will appear here automatically.</p>
        </div>
      ) : (
        <div className="ops-card-grid grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {activeOrders.map((order) => {
            const action = nextStatus[order.status];
            const elapsed = Math.max(0, Math.floor((now - new Date(order.createdAt).getTime()) / 1000));
            const elapsedLabel = elapsed >= 3600
              ? `${Math.floor(elapsed / 3600)}h ${Math.floor((elapsed % 3600) / 60)}m`
              : `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;

            return (
              <article key={order.id} className="ops-card rounded-xl border p-5" style={{ background: 'var(--ds-surface)', borderColor: order.status === 'RECEIVED' ? 'var(--ds-amber-border, #e8c875)' : 'var(--ds-border)' }}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>{order.orderNumber}</p>
                    <h3 className="mt-1 text-xl font-bold" style={{ color: 'var(--ds-text)' }}>{order.tableLabel}</h3>
                  </div>
                  <span className="rounded-md px-2.5 py-1 text-xs font-semibold" style={{ background: order.status === 'RECEIVED' ? 'var(--ds-amber-muted, #fff4d6)' : 'var(--ds-accent-muted)', color: order.status === 'RECEIVED' ? 'var(--ds-amber-text, #8a5a00)' : 'var(--ds-accent-text)' }}>
                    {order.status === 'RECEIVED' ? 'NEW ORDER' : 'PREPARING'}
                  </span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-xs tabular-nums" style={{ color: 'var(--ds-text-2)' }}>
                  <Clock3 className="h-3.5 w-3.5" /> Waiting {elapsedLabel}
                </p>
                <div className="my-4 space-y-3 border-y py-3" style={{ borderColor: 'var(--ds-border)' }}>
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-base font-semibold" style={{ color: 'var(--ds-text)' }}>
                          <span className="mr-2 inline-flex min-w-7 justify-center rounded px-2 py-0.5 text-sm" style={{ background: 'var(--ds-elevated)' }}>{item.quantity}×</span>
                          {item.name}
                        </p>
                        {item.specialInstructions && (
                          <p className="mt-1 ml-9 whitespace-pre-wrap break-words text-sm font-medium" style={{ color: 'var(--ds-amber-text, #8a5a00)' }}>Note: {item.specialInstructions}</p>
                        )}
                      </div>
                      {order.status === 'PREPARING' && (item.preparationStatus === 'READY' ? (
                        <span className="shrink-0 rounded px-2 py-1 text-xs font-semibold" style={{ background: 'var(--ds-accent-muted)', color: 'var(--ds-accent-text)' }}>Ready</span>
                      ) : (
                        <button type="button" disabled={readyItem.isPending} onClick={() => readyItem.mutate({ orderId: order.id, itemId: item.id })} className="shrink-0 rounded-md border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50" style={{ borderColor: 'var(--ds-accent)', color: 'var(--ds-accent-text)' }}>Mark ready</button>
                      ))}
                    </div>
                  ))}
                </div>
                {action ? (
                  <button type="button" disabled={update.isPending} onClick={() => update.mutate({ id: order.id, status: action.status })} className="flex h-11 w-full items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold text-white disabled:opacity-50" style={{ background: 'var(--ds-accent)' }}>
                    <Utensils className="h-4 w-4" /> {action.label}
                  </button>
                ) : (
                  <p className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>Mark each dish ready individually. The waiter queue opens when all dishes are ready.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
