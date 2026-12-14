
'use client';

import { useEffect, useState, Suspense } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useBranches } from '@/hooks/useBranches';
import { useFeedback, useFeedbackStats } from '@/hooks/useFeedback';
import { useAnalyticsTrend, useAnalyticsBranches } from '@/hooks/useAnalytics';
import {
  GitBranch, QrCode, Users, ArrowRight,
  TrendingUp, MessageSquare, Star,
  Calendar,
  CpuAi,
  ListTodo
} from 'lucide-react';
import { MetricCard } from '@/components/ui/metric-card';
import { formatDate } from '@/lib/utils';
import { LazySparklineChart, LazyAnalyticsChart } from '@/components/ui/lazy-chart';

// ── helpers ────────────────────────────────────────────────────────────────
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

type ReportingPeriod = 7 | 30 | 90;

const ratingColor = (r: number) =>
  r >= 4 ? 'var(--ds-green-text)' : r === 3 ? 'var(--ds-amber-text)' : 'var(--ds-red-text)';

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className="h-3 w-3"
          style={{
            color: s <= rating ? ratingColor(rating) : 'var(--ds-text-disabled)',
            fill: s <= rating ? ratingColor(rating) : 'transparent',
          }}
        />
      ))}
    </div>
  );
}

// ── page ──────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, isOwner } = useAuth();
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState<ReportingPeriod>(7);

  const today = iso(new Date());

  const fromDate = (() => {
    const date = new Date();
    date.setDate(date.getDate() - (period - 1));
    return iso(date);
  })();

  const [paymentResult, setPaymentResult] = useState<
    'success' | 'review' | 'pending' | null
  >(null);

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get('payment');

    if (result === 'success' || result === 'review' || result === 'pending') {
      setPaymentResult(result);

      void queryClient.invalidateQueries({
        queryKey: ['subscription', 'me'],
      });

      void queryClient.invalidateQueries({
        queryKey: ['payments', 'history'],
      });
    }
  }, [queryClient]);

  const {
    data: branches,
    isLoading: branchesLoading,
    isError: branchesError,
  } = useBranches();

  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useFeedbackStats();

  // F1.2 — 7-day trend sparkline
  const {
    data: trendData,
    isLoading: trendLoading,
    isError: trendError,
  } = useAnalyticsTrend(
    { from: fromDate, to: today },
    'day'
  );
  const sparkPoints = (trendData ?? [])
    .map((p) => ({
      d: p.period.slice(5),
      avg: p.averageRating,
    }))
    .filter((p): p is { d: string; avg: number } => p.avg !== null);

  // F1.3 — last 5 submissions
  const {
    data: recentPage,
    isLoading: recentLoading,
    isError: recentError,
  } = useFeedback({ size: 5, page: 0 });
  const recent = recentPage?.content ?? [];

  // F1.4 — branch comparison
  const {
    data: branchStats,
    isLoading: branchStatsLoading,
    isError: branchStatsError,
  } = useAnalyticsBranches({
    from: fromDate,
    to: today,
  });

  const branchChartData = (branchStats ?? []).filter(
    (branch): branch is typeof branch & { averageRating: number } =>
      branch.averageRating !== null
  );

  const activeBranches = branches?.filter((b) => b.active) ?? [];
  const inactiveBranches = branches?.filter((b) => !b.active) ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-1 sm:px-2">
      {/* Dashboard welcome header */}
      <section
        className="relative overflow-hidden rounded-2xl"
        style={{
          background:
            'linear-gradient(115deg, var(--ds-elevated) 0%, var(--ds-surface) 65%, rgba(122,14,34,0.13) 100%)',
          border: '1px solid var(--ds-border-2)',
        }}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full blur-3xl"
          style={{ background: 'rgba(196,30,58,0.12)' }}
        />

        <div className="relative flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7 lg:p-8">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.22em] sm:text-xs"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                Restaurant command center
              </p>
            </div>

            <h1
              className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl"
              style={{ color: 'var(--ds-text)' }}
            >
              Welcome back, {user?.name?.split(' ')[0] ?? 'there'}
              <span style={{ color: 'var(--ds-accent-text)' }}>.</span>
            </h1>

            <p
              className="mt-2 max-w-xl text-xs leading-6 sm:text-sm"
              style={{ color: 'var(--ds-text-2)' }}
            >
              Your restaurant network at a glance. Monitor performance,
              understand customer feedback, and keep your branches running.
            </p>
          </div>

          <div
            className="flex w-fit flex-shrink-0 items-center gap-3 rounded-xl px-4 py-3"
            style={{
              background: 'rgba(0,0,0,0.24)',
              border: '1px solid var(--ds-border-2)',
            }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{
                background: 'var(--ds-accent-muted)',
                color: 'var(--ds-accent-text)',
              }}
            >
              <Calendar className="h-5 w-5" />
            </div>

            <div>
              <p
                className="text-[10px] font-medium uppercase tracking-wider"
                style={{ color: 'var(--ds-text-3)' }}
              >
                Today
              </p>
              <p
                className="mt-0.5 text-sm font-semibold"
                style={{ color: 'var(--ds-text)' }}
              >
                {new Date().toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>
      </section>

      {paymentResult && (
        <div
          role="status"
          className="flex flex-wrap items-start justify-between gap-3 rounded-md px-3 py-3 sm:px-4"
          style={{
            background:
              paymentResult === 'success'
                ? 'var(--ds-green-muted)'
                : paymentResult === 'review'
                  ? 'var(--ds-amber-muted)'
                  : 'var(--ds-hover)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <div className="min-w-0 flex-1">
            <p
              className="text-sm font-semibold"
              style={{
                color:
                  paymentResult === 'success'
                    ? 'var(--ds-green-text)'
                    : paymentResult === 'review'
                      ? 'var(--ds-amber-text)'
                      : 'var(--ds-text)',
              }}
            >
              {paymentResult === 'success'
                ? 'Growth subscription activated'
                : paymentResult === 'review'
                  ? 'Payment received — verification review required'
                  : 'Payment verification is still pending'}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--ds-text-2)' }}>
              {paymentResult === 'success'
                ? 'Your payment was verified successfully. Growth features are now available.'
                : paymentResult === 'review'
                  ? 'Your payment has been flagged for review. Growth access will remain unchanged until verification is completed.'
                  : 'The payment gateway has not yet confirmed the transaction. Your subscription will update after server-side verification.'}
            </p>
            <Link
              href="/dashboard/subscription"
              className="inline-block text-xs mt-2 underline"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              View subscription
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setPaymentResult(null)}
            className="text-xs flex-shrink-0"
            style={{ color: 'var(--ds-text-2)' }}
            aria-label="Dismiss payment notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* F1.1 — metric cards */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
              At a glance
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ds-text-3)' }}>
              Key performance indicators across your network
            </p>
          </div>

          <div
            className="inline-flex w-full items-center gap-1 rounded-lg p-1 sm:w-fit"
            style={{
              background: 'var(--ds-elevated)',
              border: '1px solid var(--ds-border)',
            }}
            role="group"
            aria-label="Analytics reporting period"
          >
            {([7, 30, 90] as const).map((days) => {
              const selected = period === days;

              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setPeriod(days)}
                  aria-pressed={selected}
                  className="flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors sm:flex-none"
                  style={{
                    background: selected ? 'var(--ds-accent)' : 'transparent',
                    color: selected ? 'var(--ds-cream)' : 'var(--ds-text-2)',
                  }}
                >
                  {days}D
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricCard
            label="Active Branches"
            href="/dashboard/branches"
            value={
              branchesLoading
                ? '—'
                : branchesError
                  ? '!'
                  : activeBranches.length
            }
            sub={
              branchesLoading
                ? 'Loading branches…'
                : branchesError
                  ? 'Could not load branches'
                  : `${inactiveBranches.length} inactive`
            }
            icon={<GitBranch className="h-3.5 w-3.5" />}
            loading={branchesLoading}
          />
          <MetricCard
            label="Total Feedback"
            href="/dashboard/feedback"
            loading={statsLoading}
            value={
              statsLoading ? '—' : statsError ? '!' : stats?.totalFeedback ?? 0
            }
            sub={
              statsLoading
                ? 'Loading feedback…'
                : statsError
                  ? 'Could not load statistics'
                  : stats?.totalFeedback
                    ? 'All time'
                    : 'No data yet'
            }
            icon={<MessageSquare className="h-3.5 w-3.5" />}
          />
          <MetricCard
            label="Avg. Rating"
            href="/dashboard/performance"
            loading={statsLoading}
            value={
              statsLoading
                ? '—'
                : statsError
                  ? '!'
                  : stats?.averageRating != null
                    ? stats.averageRating.toFixed(2)
                    : '—'
            }
            sub={
              statsLoading
                ? 'Loading rating…'
                : statsError
                  ? 'Could not load statistics'
                  : stats?.totalFeedback
                    ? 'out of 5.00'
                    : 'No data yet'
            }
            icon={<TrendingUp className="h-3.5 w-3.5" />}
            iconColor="var(--ds-amber-text)"
            iconBg="var(--ds-amber-muted)"
          />
          <MetricCard
            label="Positive (4–5★)"
            href="/dashboard/feedback"
            loading={statsLoading}
            value={
              statsLoading
                ? '—'
                : statsError
                  ? '!'
                  : stats?.totalFeedback
                    ? `${Math.round(((stats.fourStar + stats.fiveStar) / stats.totalFeedback) * 100)}%`
                    : '—'
            }
            sub={
              statsLoading
                ? 'Loading reviews…'
                : statsError
                  ? 'Could not load statistics'
                  : stats?.totalFeedback
                    ? `${stats.fourStar + stats.fiveStar} reviews`
                    : 'No data yet'
            }
            icon={<Star className="h-3.5 w-3.5" />}
            iconColor="var(--ds-green-text)"
            iconBg="var(--ds-green-muted)"
          />
        </div>
      </section>

      {/* F1.2 — 7-day sparkline (lazy loaded) */}
      <section
        className="relative overflow-hidden rounded-xl p-4 sm:p-6"
        style={{
          background: 'linear-gradient(145deg, var(--ds-elevated), var(--ds-surface) 65%)',
          border: '1px solid var(--ds-border-2)',
          boxShadow: '0 12px 36px rgba(0,0,0,0.2)',
        }}
      >
        <div
          className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-20 blur-3xl"
          style={{ background: 'var(--ds-accent)' }}
        />

        <div className="relative mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                background: 'var(--ds-accent-muted)',
                border: '1px solid rgba(122,14,34,0.25)',
              }}
            >
              <TrendingUp
                className="h-5 w-5"
                style={{ color: 'var(--ds-accent-text)' }}
              />
            </div>

            <div>
              <p
                className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: 'var(--ds-accent-text)' }}
              >
                Customer sentiment
              </p>
              <h2
                className="text-base font-bold tracking-tight sm:text-lg"
                style={{ color: 'var(--ds-text)' }}
              >
                Rating trend
              </h2>
              <p
                className="mt-1 text-xs"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {`Average customer rating · Last ${period} days`}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/performance"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all hover:gap-3"
            style={{
              color: 'var(--ds-accent-text)',
              background: 'var(--ds-accent-muted)',
              border: '1px solid rgba(122,14,34,0.25)',
            }}
          >
            Full analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative">
          {trendLoading ? (
            <div className="space-y-3" aria-label="Loading rating trend">
              <div
                className="h-48 animate-pulse rounded-lg"
                style={{ background: 'var(--ds-elevated)' }}
              />
              <div className="flex justify-between gap-3">
                {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                  <div
                    key={item}
                    className="h-2 w-8 animate-pulse rounded"
                    style={{ background: 'var(--ds-elevated)' }}
                  />
                ))}
              </div>
            </div>
          ) : trendError ? (
            <div
              className="flex min-h-48 flex-col items-center justify-center rounded-lg px-4 text-center"
              style={{
                background: 'var(--ds-elevated)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <TrendingUp
                className="mb-3 h-7 w-7"
                style={{ color: 'var(--ds-text-3)' }}
              />
              <p className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
                Unable to load rating trend
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Please try again later.
              </p>
            </div>
          ) : sparkPoints.length === 0 ? (
            <div
              className="flex min-h-48 flex-col items-center justify-center rounded-lg px-4 text-center"
              style={{
                background: 'var(--ds-elevated)',
                border: '1px solid var(--ds-border)',
              }}
            >
              <TrendingUp
                className="mb-3 h-7 w-7"
                style={{ color: 'var(--ds-text-3)' }}
              />
              <p className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
                No rating data yet
              </p>
              <p className="mt-1 max-w-xs text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Customer rating trends will appear here once feedback is received.
              </p>
            </div>
          ) : (
            <Suspense
              fallback={
                <div
                  className="h-56 animate-pulse rounded-lg"
                  style={{ background: 'var(--ds-elevated)' }}
                />
              }
            >
              <LazySparklineChart data={sparkPoints} />
            </Suspense>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {/* F1.3 — Recent feedback */}
          <section
            className="relative overflow-hidden rounded-xl p-4 sm:p-5"
            style={{
              background: 'linear-gradient(145deg, var(--ds-elevated), var(--ds-surface) 70%)',
              border: '1px solid var(--ds-border-2)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
            }}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: 'var(--ds-accent-muted)',
                    border: '1px solid rgba(122,14,34,0.25)',
                  }}
                >
                  <MessageSquare
                    className="h-5 w-5"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />
                </div>

                <div>
                  <p
                    className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: 'var(--ds-accent-text)' }}
                  >
                    Customer voice
                  </p>
                  <h2
                    className="text-base font-bold tracking-tight"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    Recent feedback
                  </h2>
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    Latest customer responses
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/feedback"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all hover:gap-3"
                style={{
                  color: 'var(--ds-accent-text)',
                  background: 'var(--ds-accent-muted)',
                  border: '1px solid rgba(122,14,34,0.25)',
                }}
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {recentLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-xl p-4"
                    style={{
                      background: 'var(--ds-elevated)',
                      border: '1px solid var(--ds-border)',
                    }}
                  >
                    <div
                      className="h-11 w-11 shrink-0 animate-pulse rounded-xl"
                      style={{ background: 'var(--ds-hover)' }}
                    />
                    <div className="min-w-0 flex-1 space-y-3">
                      <div
                        className="h-3 w-32 animate-pulse rounded"
                        style={{ background: 'var(--ds-hover)' }}
                      />
                      <div
                        className="h-3 w-full animate-pulse rounded"
                        style={{ background: 'var(--ds-hover)' }}
                      />
                      <div
                        className="h-3 w-2/3 animate-pulse rounded"
                        style={{ background: 'var(--ds-hover)' }}
                      />
                    </div>
                  </div>
                ))
              ) : recentError ? (
                <div
                  className="flex min-h-32 items-center justify-center rounded-xl px-4 text-center text-sm"
                  style={{
                    color: 'var(--ds-text-3)',
                    background: 'var(--ds-elevated)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  Unable to load recent feedback. Please try again later.
                </div>
              ) : recent.length === 0 ? (
                <div
                  className="flex min-h-32 flex-col items-center justify-center rounded-xl px-4 text-center"
                  style={{
                    color: 'var(--ds-text-3)',
                    background: 'var(--ds-elevated)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <MessageSquare className="mb-2 h-7 w-7 opacity-50" />
                  <p className="text-sm font-semibold" style={{ color: 'var(--ds-text-2)' }}>
                    No feedback yet
                  </p>
                  <p className="mt-1 text-xs">
                    Customer responses will appear here.
                  </p>
                </div>
              ) : recent.map((fb) => (
                <article
                  key={fb.id}
                  className="flex min-w-0 items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[var(--ds-hover)] sm:gap-4 sm:p-4"
                  style={{
                    background: 'var(--ds-elevated)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <div
                    className="flex h-11 w-11 flex-shrink-0 flex-col items-center justify-center rounded-xl"
                    style={
                      fb.rating <= 2
                        ? {
                            background: 'var(--ds-red-muted)',
                            color: 'var(--ds-red-text)',
                            border: '1px solid rgba(239,68,68,0.16)',
                          }
                        : fb.rating === 3
                          ? {
                              background: 'var(--ds-amber-muted)',
                              color: 'var(--ds-amber-text)',
                              border: '1px solid rgba(245,158,11,0.16)',
                            }
                          : {
                              background: 'var(--ds-green-muted)',
                              color: 'var(--ds-green-text)',
                              border: '1px solid rgba(34,197,94,0.16)',
                            }
                    }
                  >
                    <span className="text-base font-bold leading-none tabular-nums">
                      {fb.rating}
                    </span>
                    <span className="mt-1 text-[8px] font-semibold tracking-wide opacity-75">
                      OUT OF 5
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      <StarRating rating={fb.rating} />

                      <span
                        className="text-[10px]"
                        style={{ color: 'var(--ds-text-3)' }}
                      >
                        {formatDate(fb.createdAt)}
                      </span>

                      {fb.anonymous && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[9px] font-semibold"
                          style={{
                            background: 'var(--ds-surface)',
                            color: 'var(--ds-text-3)',
                            border: '1px solid var(--ds-border-2)',
                          }}
                        >
                          Anonymous
                        </span>
                      )}
                    </div>

                    {fb.comment ? (
                      <p
                        className="break-words text-xs leading-relaxed sm:text-[13px]"
                        style={{ color: 'var(--ds-text-2)' }}
                      >
                        {fb.comment}
                      </p>
                    ) : (
                      <p
                        className="text-xs italic"
                        style={{ color: 'var(--ds-text-disabled)' }}
                      >
                        Rating only — no written comment
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Right column — quick actions + F1.4 branch comparison */}
        <div className="min-w-0 space-y-4">
          <section
            className="relative overflow-hidden rounded-xl p-4 sm:p-5"
            style={{
              background: 'linear-gradient(145deg, var(--ds-elevated), var(--ds-surface) 70%)',
              border: '1px solid var(--ds-border-2)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
            }}
          >
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-3xl"
              style={{ background: 'var(--ds-accent)' }}
            />

            <div className="relative mb-5 flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: 'var(--ds-accent-muted)',
                  border: '1px solid rgba(122,14,34,0.25)',
                }}
              >
                <ListTodo
                  className="h-5 w-5"
                  style={{ color: 'var(--ds-accent-text)' }}
                />
              </div>

              <div>
                <p
                  className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: 'var(--ds-accent-text)' }}
                >
                  Workspace
                </p>
                <h2
                  className="text-base font-bold tracking-tight"
                  style={{ color: 'var(--ds-text)' }}
                >
                  Quick actions
                </h2>
                <p
                  className="mt-0.5 text-xs"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  Your frequently used shortcuts
                </p>
              </div>
            </div>

            <div className="relative space-y-2">
              {[
                { href: '/dashboard/feedback', icon: MessageSquare, label: 'Customer Feedback', sub: 'Read submissions', color: 'var(--ds-accent-text)', bg: 'var(--ds-accent-muted)' },
                { href: '/dashboard/ai', icon: CpuAi, label: 'AI Insights', sub: 'Generate summary', color: 'var(--ds-violet-text)', bg: 'var(--ds-violet-muted)' },
                { href: '/dashboard/qr', icon: QrCode, label: 'QR Codes', sub: 'Download codes', color: 'var(--ds-orange-text)', bg: 'var(--ds-orange-muted)' },
                ...(isOwner ? [{ href: '/dashboard/managers', icon: Users, label: 'Team', sub: 'Manage managers', color: 'var(--ds-green-text)', bg: 'var(--ds-green-muted)' }] : []),
              ].map(({ href, icon: Icon, label, sub, color, bg }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent-bright)] sm:px-3.5"
                  style={{
                    background: 'var(--ds-elevated)',
                    border: '1px solid var(--ds-border)',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'var(--ds-hover)';
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--ds-border-2)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.background = 'var(--ds-elevated)';
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--ds-border)';
                  }}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                    style={{ background: bg, color }}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {label}
                    </p>
                    <p
                      className="mt-0.5 text-xs"
                      style={{ color: 'var(--ds-text-3)' }}
                    >
                      {sub}
                    </p>
                  </div>

                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 group-hover:translate-x-0.5"
                    style={{ background: 'var(--ds-surface)' }}
                  >
                    <ArrowRight
                      className="h-4 w-4 opacity-60 transition-opacity group-hover:opacity-100"
                      style={{ color: 'var(--ds-accent-text)' }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* F1.4 — Branch comparison */}
          <section
            className="relative overflow-hidden rounded-xl p-4 sm:p-6"
            style={{
              background: 'linear-gradient(145deg, var(--ds-elevated), var(--ds-surface) 65%)',
              border: '1px solid var(--ds-border-2)',
              boxShadow: '0 12px 36px rgba(0,0,0,0.2)',
            }}
          >
            <div
              className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full opacity-20 blur-3xl"
              style={{ background: 'var(--ds-accent)' }}
            />

            <div className="relative mb-6 flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    background: 'var(--ds-accent-muted)',
                    border: '1px solid rgba(122,14,34,0.25)',
                  }}
                >
                  <GitBranch
                    className="h-5 w-5"
                    style={{ color: 'var(--ds-accent-text)' }}
                  />
                </div>

                <div>
                  <p
                    className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: 'var(--ds-accent-text)' }}
                  >
                    Location insights
                  </p>
                  <h2
                    className="text-base font-bold tracking-tight sm:text-lg"
                    style={{ color: 'var(--ds-text)' }}
                  >
                    Branch performance
                  </h2>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: 'var(--ds-text-3)' }}
                  >
                    {`Average customer ratings · Last ${period} days`}
                  </p>
                </div>
              </div>

              <span
                className="rounded-full px-3 py-1.5 text-[10px] font-semibold"
                style={{
                  color: 'var(--ds-text-2)',
                  background: 'var(--ds-hover)',
                  border: '1px solid var(--ds-border-2)',
                }}
              >
                {`${branchChartData.length} ${branchChartData.length === 1 ? 'branch' : 'branches'}`}
              </span>
            </div>

            <div className="relative">
              {branchStatsLoading ? (
                <div
                  className="h-64 animate-pulse rounded-lg"
                  style={{ background: 'var(--ds-elevated)' }}
                />
              ) : branchStatsError ? (
                <div
                  className="flex min-h-64 items-center justify-center rounded-lg px-4 text-center text-sm"
                  style={{
                    color: 'var(--ds-text-3)',
                    background: 'var(--ds-surface)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  Unable to load branch performance. Please try again later.
                </div>
              ) : branchChartData.length === 0 ? (
                <div
                  className="flex min-h-64 flex-col items-center justify-center rounded-lg px-4 text-center"
                  style={{
                    color: 'var(--ds-text-3)',
                    background: 'var(--ds-surface)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <GitBranch className="mb-3 h-8 w-8 opacity-50" />
                  <p className="text-sm font-semibold" style={{ color: 'var(--ds-text-2)' }}>
                    No branch performance data yet
                  </p>
                  <p className="mt-1 text-xs">
                    Ratings will appear here when branches receive feedback.
                  </p>
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div
                      className="h-64 animate-pulse rounded-lg"
                      style={{ background: 'var(--ds-elevated)' }}
                    />
                  }
                >
                  <LazyAnalyticsChart data={branchChartData} />
                </Suspense>
              )}
            </div>

            <div
              className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <p className="text-[11px]" style={{ color: 'var(--ds-text-3)' }}>
                Sorted by average customer rating
              </p>

              <Link
                href="/dashboard/performance"
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-all hover:gap-3"
                style={{
                  color: 'var(--ds-accent-text)',
                  background: 'var(--ds-accent-muted)',
                  border: '1px solid rgba(122,14,34,0.25)',
                }}
              >
                View full comparison
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
