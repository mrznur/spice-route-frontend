
'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import {
  Check, CreditCard, CalendarClock, ShieldCheck, AlertCircle,
} from 'lucide-react';

import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { GrowthCheckoutForm } from '@/features/billing/components/GrowthCheckoutForm';
import { PaymentHistory } from '@/features/billing/components/PaymentHistory';
import type { ApiError } from '@/types';
import type {
  SubscriptionPlan,
  SubscriptionResponse,
} from '@/types/subscription';

const queryKey = ['subscription', 'me'];

const featureLabels: { key: keyof SubscriptionPlan; label: string }[] = [
  { key: 'qrCodes', label: 'QR code feedback collection' },
  { key: 'basicAnalytics', label: 'Basic analytics' },
  { key: 'fullAnalytics', label: 'Full analytics and trends' },
  { key: 'managerAccounts', label: 'Manager accounts' },
  { key: 'aiSummaries', label: 'AI feedback summaries' },
  { key: 'pdfExports', label: 'PDF exports' },
  { key: 'emailSupport', label: 'Email support' },
  { key: 'prioritySupport', label: 'Priority support' },
  { key: 'customIntegrations', label: 'Custom integrations' },
  { key: 'ssoSaml', label: 'SSO / SAML' },
  { key: 'dedicatedOnboarding', label: 'Dedicated onboarding' },
  { key: 'sla', label: 'Service-level agreement' },
  { key: 'dedicatedSupport', label: 'Dedicated support' },
];

function formatDate(value: string | null) {
  if (!value) return '—';

  return new Date(value).toLocaleDateString('en-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  });
}

function formatPrice(value: number) {
  return `৳${value.toLocaleString('en-BD')}`;
}

function limitLabel(value: number | null) {
  return value === null ? 'Unlimited' : value.toString();
}

function statusStyle(status: string) {
  if (status === 'ACTIVE' || status === 'TRIALING') {
    return {
      background: 'var(--ds-green-muted)',
      color: 'var(--ds-green-text)',
    };
  }

  if (status === 'PAST_DUE' || status === 'SUSPENDED') {
    return {
      background: 'var(--ds-red-muted)',
      color: 'var(--ds-red-text)',
    };
  }

  return {
    background: 'var(--ds-hover)',
    color: 'var(--ds-text-2)',
  };
}

export default function SubscriptionPage() {
  const { isOwner } = useAuth();
  const queryClient = useQueryClient();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const subscriptionQuery = useQuery({
    queryKey,
    queryFn: async () => {
      const response = await api.get<SubscriptionResponse>(
        '/api/subscription/me',
      );
      return response.data;
    },
  });

  const plansQuery = useQuery({
    queryKey: ['subscription', 'plans'],
    queryFn: async () => {
      const response = await api.get<SubscriptionPlan[]>(
        '/api/subscription/plans',
      );
      return response.data;
    },
  });

  const refreshSubscription = () =>
    queryClient.invalidateQueries({ queryKey });

  const trialMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post<SubscriptionResponse>(
        '/api/subscription/trial',
      );
      return response.data;
    },
    onSuccess: async () => {
      toast.success('Your Growth trial has started');
      await refreshSubscription();
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.error || 'Unable to start the Growth trial',
      );
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post<SubscriptionResponse>(
        '/api/subscription/cancel',
      );
      return response.data;
    },
    onSuccess: async (subscription) => {
      setConfirmCancel(false);
      toast.success(
        subscription.status === 'CANCELLED'
          ? 'Your trial has been cancelled'
          : 'Cancellation has been scheduled',
      );
      await refreshSubscription();
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.error || 'Unable to cancel subscription',
      );
    },
  });

  const resumeMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post<SubscriptionResponse>(
        '/api/subscription/resume',
      );
      return response.data;
    },
    onSuccess: async () => {
      toast.success('Your subscription cancellation has been reversed');
      await refreshSubscription();
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(
        error.response?.data?.error || 'Unable to resume subscription',
      );
    },
  });

  const subscription = subscriptionQuery.data;
  const plan = subscription?.plan;

  const canStartTrial = Boolean(
    subscription &&
    plan &&
    isOwner &&
    !subscription.grandfathered &&
    !subscription.trialStartedAt &&
    plan.code === 'STARTER',
  );

  const canCancel = Boolean(
    subscription &&
    plan &&
    isOwner &&
    !subscription.grandfathered &&
    plan.code !== 'STARTER' &&
    ['TRIALING', 'ACTIVE'].includes(subscription.status) &&
    !subscription.cancelAtPeriodEnd,
  );

  const canResume = Boolean(
    subscription &&
    plan &&
    isOwner &&
    !subscription.grandfathered &&
    plan.code !== 'STARTER' &&
    subscription.status === 'ACTIVE' &&
    subscription.cancelAtPeriodEnd,
  );

  if (subscriptionQuery.isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader
          title="Billing & Plan"
          subtitle="Manage your SpiceRoute subscription."
        />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (subscriptionQuery.isError || !subscription || !plan) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <PageHeader title="Billing & Plan" />
        <div
          className="rounded-md p-5"
          style={{
            background: 'var(--ds-surface)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <p className="text-sm" style={{ color: 'var(--ds-red-text)' }}>
            Unable to load subscription information. Please refresh the page
            and try again.
          </p>
          <Button
            className="mt-4"
            onClick={() => subscriptionQuery.refetch()}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const enabledFeatures = featureLabels.filter(
    ({ key }) => plan[key] === true,
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Billing & Plan"
        subtitle="View your current plan, subscription limits, and billing status."
      />

      {isOwner &&
        !subscription.grandfathered &&
        (plan.code === 'STARTER' ||
          (plan.code === 'GROWTH' && subscription.status === 'TRIALING')) && (
          {plansQuery.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : plansQuery.data?.some((availablePlan) => availablePlan.code === 'GROWTH') ? (
            <GrowthCheckoutForm monthlyPriceBdt={plansQuery.data.find((availablePlan) => availablePlan.code === 'GROWTH')!.monthlyPriceBdt} />
          ) : (
            <p className="rounded-md p-4 text-sm" style={{ background: 'var(--ds-surface)', color: 'var(--ds-text-2)', border: '1px solid var(--ds-border)' }}>
              Growth checkout is unavailable because its plan details could not be loaded.
            </p>
          )}
        )}

      {/* Current subscription */}
      <section
        id="cancellation"
        className="rounded-md overflow-hidden"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div
          className="px-5 py-4 flex items-center justify-between gap-3"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <div className="flex items-center gap-2">
            <CreditCard
              className="h-4 w-4"
              style={{ color: 'var(--ds-accent-text)' }}
            />
            <h2
              className="text-sm font-semibold"
              style={{ color: 'var(--ds-text)' }}
            >
              Current Subscription
            </h2>
          </div>

          <span
            className="rounded px-2.5 py-1 text-xs font-semibold"
            style={statusStyle(subscription.status)}
          >
            {subscription.status.replaceAll('_', ' ')}
          </span>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p
                className="text-xs"
                style={{ color: 'var(--ds-text-3)' }}
              >
                Current plan
              </p>
              <h3
                className="text-2xl font-semibold mt-1"
                style={{ color: 'var(--ds-text)' }}
              >
                {plan.name}
              </h3>
              <p
                className="text-sm mt-1"
                style={{ color: 'var(--ds-text-2)' }}
              >
                {plan.description}
              </p>
            </div>

            <div className="text-right">
              <p
                className="text-2xl font-semibold"
                style={{ color: 'var(--ds-text)' }}
              >
                {formatPrice(plan.monthlyPriceBdt)}
              </p>
              <p
                className="text-xs"
                style={{ color: 'var(--ds-text-3)' }}
              >
                per month
              </p>
            </div>
          </div>

          {subscription.grandfathered && (
            <div
              className="rounded-md p-3 flex gap-2"
              style={{
                background: 'var(--ds-hover)',
                color: 'var(--ds-text-2)',
              }}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="text-xs">
                This is a grandfathered subscription. Your existing
                subscription benefits are preserved.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Subscription started
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--ds-text)' }}>
                {formatDate(subscription.startedAt)}
              </p>
            </div>

            {subscription.status === 'TRIALING' && (
              <div>
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Trial ends
                </p>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text)' }}>
                  {formatDate(subscription.trialEndsAt)}
                </p>
              </div>
            )}

            {subscription.currentPeriodEnd && (
              <div>
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Current period ends
                </p>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text)' }}>
                  {formatDate(subscription.currentPeriodEnd)}
                </p>
              </div>
            )}
          </div>

          {subscription.cancelAtPeriodEnd && (
            <div
              className="rounded-md p-3 flex gap-2"
              style={{
                background: 'var(--ds-hover)',
                color: 'var(--ds-text-2)',
              }}
            >
              <CalendarClock className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="text-xs">
                Cancellation is scheduled. Your current access remains
                available until {formatDate(subscription.currentPeriodEnd)}.
              </p>
            </div>
          )}

          {canResume && (
            <div className="pt-2">
              <Button
                loading={resumeMutation.isPending}
                disabled={resumeMutation.isPending}
                onClick={() => resumeMutation.mutate()}
              >
                Resume subscription
              </Button>
              <p
                className="text-xs mt-2"
                style={{ color: 'var(--ds-text-3)' }}
              >
                Keep your current paid plan active beyond the scheduled
                cancellation date.
              </p>
            </div>
          )}

          {subscription.status === 'PAST_DUE' && (
            <div
              className="rounded-md p-3 flex gap-2"
              style={{
                background: 'var(--ds-red-muted)',
                color: 'var(--ds-red-text)',
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="text-xs">
                Your subscription has a payment issue. Please contact
                support to resolve it.
              </p>
            </div>
          )}

          {canCancel && (
            <div className="pt-2">
              {!confirmCancel ? (
                <Button
                variant="outline"
                className="border-red-500 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                onClick={() => setConfirmCancel(true)}>
                Cancel subscription
                </Button>
              ) : (
                <div
                  className="rounded-md p-4 space-y-3"
                  style={{
                    border: '1px solid var(--ds-border)',
                    background: 'var(--ds-hover)',
                  }}
                >
                  <p className="text-sm" style={{ color: 'var(--ds-text)' }}>
                    {subscription.status === 'TRIALING'
                      ? 'Cancel your trial? This will immediately return your account to the Starter plan.'
                      : 'Schedule cancellation? Your paid access will remain until the current billing period ends.'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="destructive"
                      loading={cancelMutation.isPending}
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate()}
                    >
                      Confirm cancellation
                    </Button>
                    <Button
                      variant="outline"
                      disabled={cancelMutation.isPending}
                      onClick={() => setConfirmCancel(false)}
                    >
                      Keep subscription
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!isOwner && (
            <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
              Only the restaurant owner can manage the subscription.
            </p>
          )}
        </div>
      </section>

      {isOwner && <PaymentHistory />}

      {/* Plan limits */}
      <section
        className="rounded-md"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div
          className="px-5 py-4"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            Plan Limits
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5">
          {[
            { label: 'Branches', value: limitLabel(plan.maxBranches) },
            { label: 'Tables', value: limitLabel(plan.maxTables) },
            { label: 'Managers', value: limitLabel(plan.maxManagers) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-md p-4"
              style={{ background: 'var(--ds-hover)' }}
            >
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                {item.label}
              </p>
              <p
                className="text-xl font-semibold mt-1"
                style={{ color: 'var(--ds-text)' }}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Included features */}
      <section
        className="rounded-md"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div
          className="px-5 py-4"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            Included Features
          </h2>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {enabledFeatures.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-2">
              <Check
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--ds-green)' }}
              />
              <span className="text-sm" style={{ color: 'var(--ds-text-2)' }}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Available plans */}
      <section
        className="rounded-md"
        style={{
          background: 'var(--ds-surface)',
          border: '1px solid var(--ds-border)',
        }}
      >
        <div
          className="px-5 py-4"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--ds-text)' }}
          >
            Available Plans
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
            Compare the plans available for your restaurant.
          </p>
        </div>

        <div className="p-5 space-y-4">
          {plansQuery.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : plansQuery.isError ? (
            <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
              Unable to load available plans.
            </p>
          ) : (
            plansQuery.data?.map((availablePlan) => {
              const isCurrent = availablePlan.code === plan.code;

              return (
                <div
                  key={availablePlan.id}
                  className="rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{
                    border: '1px solid var(--ds-border)',
                    background: isCurrent ? 'var(--ds-hover)' : 'transparent',
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: 'var(--ds-text)' }}
                      >
                        {availablePlan.name}
                      </p>
                      {isCurrent && (
                        <span
                          className="text-[10px] rounded px-2 py-0.5"
                          style={{
                            background: 'var(--ds-accent-muted)',
                            color: 'var(--ds-accent-text)',
                          }}
                        >
                          Current plan
                        </span>
                      )}
                    </div>
                    <p
                      className="text-xs mt-1"
                      style={{ color: 'var(--ds-text-2)' }}
                    >
                      {availablePlan.description}
                    </p>
                    <p
                      className="text-xs mt-2"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      {limitLabel(availablePlan.maxBranches)} branches ·{' '}
                      {limitLabel(availablePlan.maxTables)} tables ·{' '}
                      {limitLabel(availablePlan.maxManagers)} managers
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p
                      className="text-lg font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {formatPrice(availablePlan.monthlyPriceBdt)}
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      per month
                    </p>
                    {availablePlan.trialDays > 0 && (
                      <p
                        className="text-xs mt-1"
                        style={{ color: 'var(--ds-green-text)' }}
                      >
                        {availablePlan.trialDays}-day free trial
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {canStartTrial && (
            <div className="pt-2">
              <Button
                loading={trialMutation.isPending}
                disabled={trialMutation.isPending}
                onClick={() => trialMutation.mutate()}
              >
                Start 14-day Growth trial
              </Button>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
