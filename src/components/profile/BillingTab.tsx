'use client';

import Link from 'next/link';
import type { ExtendedUser } from '@/components/profile/types';
import { Shield, CreditCard, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function BillingTab({
  user,
  isSuperAdmin,
}: {
  user: ExtendedUser;
  isSuperAdmin: boolean;
}) {
  if (isSuperAdmin) {
    return (
      <div className="space-y-6 max-w-xl">
        <div className="space-y-1.5">
          <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
            Platform billing overview
          </h3>
          <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
            View all restaurant subscriptions and revenue.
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

  const isGrowth = user.subscriptionPlan === 'GROWTH';
  const isTrialing = user.subscriptionStatus === 'TRIALING';

  return (
    <div className="space-y-6 max-w-xl">
      <div className="space-y-1.5">
        <h3 className="font-semibold" style={{ color: 'var(--ds-text)' }}>
          Subscription
        </h3>
        <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
          Manage your restaurants plan and billing.
        </p>
      </div>

      <div
        className="p-4 rounded-lg"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <p className="font-semibold" style={{ color: 'var(--ds-text)' }}>
              Current plan
            </p>
            <p className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
              {user.subscriptionPlan || (isTrialing ? 'Growth Trial' : 'Starter')}
            </p>
          </div>

          <Badge
            variant={
              user.subscriptionStatus === 'ACTIVE'
                ? 'default'
                : isTrialing
                  ? 'secondary'
                  : 'outline'
            }
            style={{
              background:
                user.subscriptionStatus === 'ACTIVE'
                  ? 'var(--ds-green-muted)'
                  : isTrialing
                    ? 'var(--ds-amber-muted)'
                    : 'var(--ds-elevated)',
              color:
                user.subscriptionStatus === 'ACTIVE'
                  ? 'var(--ds-green-text)'
                  : isTrialing
                    ? 'var(--ds-amber-text)'
                    : 'var(--ds-text-2)',
            }}
          >
            {user.subscriptionStatus || 'INACTIVE'}
          </Badge>
        </div>

        {isTrialing && user.trialEndsAt && (
          <div
            className="mb-4 p-3 rounded-lg flex items-center gap-2"
            style={{
              background: 'var(--ds-amber-muted)',
              border: '1px solid var(--ds-amber)',
            }}
          >
            <Shield
              className="h-4 w-4 shrink-0"
              style={{ color: 'var(--ds-amber-text)' }}
            />
            <p className="text-sm" style={{ color: 'var(--ds-amber-text)' }}>
              Trial ends on{' '}
              {new Date(user.trialEndsAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            asChild
            variant={isGrowth ? 'default' : 'outline'}
            className="flex-1"
            style={{
              background: isGrowth ? 'var(--ds-accent)' : undefined,
              color: isGrowth ? '#fff' : 'var(--ds-text)',
            }}
          >
            <Link href="/dashboard/subscription">
              Growth Plan
            </Link>
          </Button>

          <Button
            asChild
            variant={!isGrowth ? 'default' : 'outline'}
            className="flex-1"
            style={{
              borderColor: 'var(--ds-border-2)',
              color: !isGrowth ? '#fff' : 'var(--ds-text)',
            }}
          >
            <Link href="/dashboard/subscription">
              Starter Plan
            </Link>
          </Button>
        </div>
      </div>

      <Button asChild variant="outline" className="w-full sm:w-auto">
        <Link href="/dashboard/subscription#payment-history">
          <CreditCard className="mr-2 h-4 w-4" />
          View billing history
        </Link>
      </Button>

      <Button
        asChild
        variant="ghost"
        className="w-full sm:w-auto"
        style={{ color: 'var(--ds-red-text)' }}
      >
        <Link href="/dashboard/subscription#cancellation">
          Cancel subscription
          <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}