'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shield, CreditCard, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { AxiosError } from 'axios';
import type { ApiError } from '@/types';

interface CurrentSubscription {
  status: string;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  plan: {
    code: string;
    name: string;
    monthlyPriceBdt: number;
  };
}

export default function BillingTab({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [subscription, setSubscription] = useState<CurrentSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(!isSuperAdmin);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (isSuperAdmin) return;

    let cancelled = false;
    async function loadSubscription() {
      try {
        const response = await api.get<CurrentSubscription>('/api/subscription/me');
        if (!cancelled) setSubscription(response.data);
      } catch (error) {
        const axiosError = error as AxiosError<ApiError>;
        if (!cancelled) {
          setLoadError(axiosError.response?.data?.error || 'Unable to load subscription details.');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadSubscription();
    return () => { cancelled = true; };
  }, [isSuperAdmin]);

  if (isSuperAdmin) {
    return (
      <div className="space-y-6 max-w-xl">
        <div className="space-y-1.5">
          <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
            Platform billing overview
          </h3>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
            View restaurant subscriptions and payment reviews from the admin dashboard.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin">
            Open admin dashboard
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--ds-text-2)' }}>
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading subscription…
      </div>
    );
  }

  if (loadError || !subscription) {
    return (
      <div className="space-y-3 max-w-xl">
        <p className="text-sm" role="alert" style={{ color: 'var(--ds-red-text)' }}>
          {loadError || 'No subscription details were returned.'}
        </p>
        <Button asChild variant="outline">
          <Link href="/dashboard/subscription">Open subscription page</Link>
        </Button>
      </div>
    );
  }

  const isGrowth = subscription.plan.code === 'GROWTH';
  const isTrialing = subscription.status === 'TRIALING';
  const statusStyle = subscription.status === 'ACTIVE'
    ? { background: 'var(--ds-green-muted)', color: 'var(--ds-green-text)' }
    : isTrialing
      ? { background: 'var(--ds-amber-muted)', color: 'var(--ds-amber-text)' }
      : { background: 'var(--ds-elevated)', color: 'var(--ds-text-2)' };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="space-y-1.5">
        <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>Subscription</h3>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Current plan and billing status from your restaurant subscription.
        </p>
      </div>

      <div className="p-4 rounded-lg" style={{ background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' }}>
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <p className="font-semibold" style={{ color: 'var(--ds-text)' }}>Current plan</p>
            <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>{subscription.plan.name}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
              ৳{subscription.plan.monthlyPriceBdt.toLocaleString('en-BD')} / month
            </p>
          </div>
          <Badge variant="outline" style={statusStyle}>{subscription.status}</Badge>
        </div>

        {isTrialing && subscription.trialEndsAt && (
          <div className="mb-4 p-3 rounded-lg flex items-center gap-2" style={{ background: 'var(--ds-amber-muted)', border: '1px solid var(--ds-amber)' }}>
            <Shield className="h-4 w-4 shrink-0" style={{ color: 'var(--ds-amber-text)' }} />
            <p className="text-sm" style={{ color: 'var(--ds-amber-text)' }}>
              Trial ends on {new Date(subscription.trialEndsAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {subscription.cancelAtPeriodEnd && subscription.currentPeriodEnd && (
          <p className="text-sm mb-4" style={{ color: 'var(--ds-amber-text)' }}>
            Cancellation is scheduled for {new Date(subscription.currentPeriodEnd).toLocaleDateString()}.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button asChild variant={isGrowth ? 'default' : 'outline'} className="flex-1" style={{ background: isGrowth ? 'var(--ds-accent)' : undefined, color: isGrowth ? '#fff' : 'var(--ds-text)' }}>
            <Link href="/dashboard/subscription">Growth Plan</Link>
          </Button>
          <Button asChild variant={!isGrowth ? 'default' : 'outline'} className="flex-1" style={{ background: !isGrowth ? 'var(--ds-accent)' : undefined, color: !isGrowth ? '#fff' : 'var(--ds-text)' }}>
            <Link href="/dashboard/subscription">Starter Plan</Link>
          </Button>
        </div>
      </div>

      <Button asChild variant="outline" className="w-full sm:w-auto">
        <Link href="/dashboard/subscription#payment-history">
          <CreditCard className="mr-2 h-4 w-4" />
          View billing history
        </Link>
      </Button>

      <Button asChild variant="ghost" className="w-full sm:w-auto" style={{ color: 'var(--ds-red-text)' }}>
        <Link href="/dashboard/subscription#cancellation">
          Cancel subscription
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
