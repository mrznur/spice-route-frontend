'use client';

import { useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDownToLine,
  CalendarDays,
  ChevronDown,
  GitBranch,
  MessageSquare,
  RefreshCw,
  Settings,
  Star,
} from 'lucide-react';

import { useBranches } from '@/hooks/useBranches';
import { useLastBranch } from '@/hooks/useLastBranch';
import { useAuth } from '@/lib/auth';
import {
  useAnalyticsBranches,
  useAnalyticsSummary,
} from '@/hooks/useAnalytics';
import { useFeedback } from '@/hooks/useFeedback';
import { useMyRestaurant, getLogoUrl } from '@/hooks/useRestaurant';
import { formatDate } from '@/lib/utils';

type ReportingPeriod = 7 | 30 | 90;
type ChartMetric = 'rating' | 'feedback';

const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const panelStyle = {
  background: 'var(--ds-surface)',
  border: '1px solid var(--ds-border)',
};

const insetStyle = {
  background: 'var(--ds-elevated)',
  border: '1px solid var(--ds-border)',
};

const textPrimary = { color: 'var(--ds-text)' };
const textSecondary = { color: 'var(--ds-text-2)' };
const textMuted = { color: 'var(--ds-text-3)' };

const chartColors = [
  '#5B7CFA',
  '#414052',
  '#414052',
  '#414052',
  '#414052',
  '#414052',
];

function downloadCsv(rows: string[][], filename: string) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(','),
    )
    .join('\r\n');

  const blob = new Blob(['\uFEFF', csv], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function DashboardTab({
  href,
  label,
  active = false,
}: {
  href: string;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className="relative shrink-0 py-3 text-[13px] transition-colors"
      style={{
        color: active ? 'var(--ds-text)' : 'var(--ds-text-3)',
        fontWeight: active ? 600 : 400,
      }}
    >
      {label}
      {active && (
        <span
          className="absolute inset-x-0 bottom-0 h-[2px]"
          style={{ background: 'var(--ds-text)' }}
        />
      )}
    </Link>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();

  const [period, setPeriod] = useState<ReportingPeriod>(30);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('rating');
  const [paymentResult, setPaymentResult] = useState<
    'success' | 'review' | 'pending' | null
  >(null);

  const today = iso(new Date());

  const fromDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - (period - 1));
    return iso(date);
  }, [period]);

  const filters = useMemo(
    () => ({
      ...(selectedBranch ? { branchId: selectedBranch } : {}),
      from: fromDate,
      to: today,
    }),
    [selectedBranch, fromDate, today],
  );

  useEffect(() => {
    const result = new URLSearchParams(window.location.search).get('payment');

    if (
      result === 'success' ||
      result === 'review' ||
      result === 'pending'
    ) {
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
    data: restaurant,
    isLoading: restaurantLoading,
  } = useMyRestaurant();

  const {
    data: branches,
    isLoading: branchesLoading,
    isError: branchesError,
  } = useBranches();

  const { user } = useAuth();
  const rememberBranch = useLastBranch(user?.id, branches, setSelectedBranch);

  const {
    data: summary,
    isLoading: summaryLoading,
    isError: summaryError,
  } = useAnalyticsSummary(filters);

  const {
    data: branchStats,
    isLoading: branchStatsLoading,
    isError: branchStatsError,
  } = useAnalyticsBranches(filters);

  const {
    data: recentPage,
    isLoading: recentLoading,
    isError: recentError,
  } = useFeedback({
    ...(selectedBranch ? { branchId: selectedBranch } : {}),
    from: fromDate,
    to: today,
    size: 8,
    page: 0,
  });

  const recent = recentPage?.content ?? [];

  const branchNames = useMemo(
    () => new Map((branches ?? []).map((branch) => [branch.id, branch.name])),
    [branches],
  );

  const positiveCount =
    (summary?.ratingCounts?.[4] ?? 0) +
    (summary?.ratingCounts?.[5] ?? 0);

  const positivePercentage =
    summary?.total
      ? Math.round((positiveCount / summary.total) * 100)
      : null;

  const sortedBranches = useMemo(
    () =>
      [...(branchStats ?? [])].sort((a, b) => {
        if (a.averageRating === null) return 1;
        if (b.averageRating === null) return -1;
        return b.averageRating - a.averageRating;
      }),
    [branchStats],
  );

  const chartValues = sortedBranches.map((branch) =>
    chartMetric === 'rating'
      ? branch.averageRating ?? 0
      : branch.count,
  );

  const chartMaximum =
    chartMetric === 'rating'
      ? 5
      : Math.max(1, ...chartValues);

  const paymentMessages = {
    success: {
      title: 'Growth subscription activated',
      description:
        'Your payment was verified successfully. Growth features are now available.',
    },
    review: {
      title: 'Payment received — verification review required',
      description:
        'Your payment has been flagged for review. Growth access will remain unchanged until verification is completed.',
    },
    pending: {
      title: 'Payment verification is still pending',
      description:
        'The payment gateway has not yet confirmed the transaction. Your subscription will update after server-side verification.',
    },
  };

  function handleRefresh() {
    void queryClient.invalidateQueries();
  }

  function handleExport() {
    const rows: string[][] = [
      ['SpiceRoute Dashboard Report'],
      ['Restaurant', restaurant?.name ?? 'Restaurant'],
      ['Period', `${fromDate} to ${today}`],
      [
        'Branch',
        selectedBranch
          ? branchNames.get(selectedBranch) ?? 'Selected branch'
          : 'All branches',
      ],
      [],
      ['Overview'],
      ['Metric', 'Value'],
      ['Total feedback', String(summary?.total ?? 0)],
      [
        'Average rating',
        summary?.averageRating != null
          ? summary.averageRating.toFixed(2)
          : 'No data',
      ],
      [
        'Positive feedback (4–5 stars)',
        positivePercentage !== null
          ? `${positivePercentage}%`
          : 'No data',
      ],
      [],
      ['Branch performance'],
      ['Branch', 'Feedback count', 'Average rating'],
      ...(branchStats ?? []).map((branch) => [
        branch.branchName,
        String(branch.count),
        branch.averageRating != null
          ? branch.averageRating.toFixed(2)
          : 'No rating',
      ]),
      [],
      ['Recent feedback'],
      ['Date', 'Branch', 'Rating', 'Customer', 'Comment'],
      ...recent.map((feedback) => [
        feedback.createdAt,
        branchNames.get(feedback.branchId) ?? 'Branch',
        `${feedback.rating}/5`,
        feedback.anonymous
          ? 'Anonymous'
          : feedback.customerName ?? 'Customer',
        feedback.comment ?? '',
      ]),
    ];

    downloadCsv(rows, `spiceroute-dashboard-${today}.csv`);
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] pb-8">
      {/* Workspace identity and actions */}
      <header className="flex min-h-[54px] flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          {restaurant?.hasLogo && restaurant.slug ? (
            <Image
              src={getLogoUrl(restaurant.slug)}
              alt={`${restaurant.name} logo`}
              width={20}
              height={20}
              unoptimized
              className="h-5 w-5 shrink-0 rounded-sm object-cover"
            />
          ) : (
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm text-[10px] font-semibold"
              style={{
                background: 'var(--ds-text)',
                color: 'var(--ds-elevated)',
              }}
            >
              {restaurant?.name?.slice(0, 1).toUpperCase() ?? 'S'}
            </span>
          )}

          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className="truncate text-[13px] font-semibold"
              style={textPrimary}
            >
              {restaurantLoading
                ? 'Loading restaurant…'
                : restaurant?.name ?? 'Restaurant'}
            </span>
            <span className="text-[12px]" style={textMuted}>
              Restaurant workspace
            </span>
            <span
              className="ml-1 rounded-sm px-2 py-1 text-[9px] font-medium tracking-[0.08em]"
              style={{
                background: 'var(--ds-hover)',
                color: 'var(--ds-text-2)',
              }}
            >
              LIVE DATA
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-md px-2.5 text-[11px] transition-colors hover:bg-[var(--ds-hover)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <RefreshCw className="h-3 w-3" />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-md px-2.5 text-[11px] transition-colors hover:bg-[var(--ds-hover)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <ArrowDownToLine className="h-3 w-3" />
            Export CSV
          </button>

          <Link
            href="/dashboard/settings"
            className="inline-flex h-[30px] items-center gap-1.5 rounded-md px-2.5 text-[11px] transition-colors hover:bg-[var(--ds-hover)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <Settings className="h-3 w-3" />
            Settings
          </Link>
        </div>
      </header>

      {/* Payment notification */}
      {paymentResult && (
        <section
          role="status"
          className="mt-4 flex flex-wrap items-start justify-between gap-3 rounded-md p-3"
          style={{
            background:
              paymentResult === 'success'
                ? 'var(--ds-green-muted)'
                : paymentResult === 'review'
                  ? 'var(--ds-amber-muted)'
                  : 'var(--ds-elevated)',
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
              {paymentMessages[paymentResult].title}
            </p>
            <p className="mt-1 text-xs" style={textSecondary}>
              {paymentMessages[paymentResult].description}
            </p>
            <Link
              href="/dashboard/subscription"
              className="mt-2 inline-block text-xs font-semibold underline"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              View subscription
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setPaymentResult(null)}
            className="text-xs"
            style={textSecondary}
            aria-label="Dismiss payment notification"
          >
            Dismiss
          </button>
        </section>
      )}

      {/* Overview navigation */}
      <nav
        className="mt-3 flex gap-6 overflow-x-auto border-b"
        style={{ borderColor: 'var(--ds-border)' }}
        aria-label="Dashboard sections"
      >
        <DashboardTab href="/dashboard" label="Overview" active />
        <DashboardTab
          href="/dashboard/performance"
          label="Branch performance"
        />
        <DashboardTab href="/dashboard/feedback" label="Feedback trends" />
        <DashboardTab href="/dashboard/ai" label="Sentiment" />
        <button
          type="button"
          onClick={handleExport}
          className="shrink-0 py-3 text-[13px] transition-colors hover:text-[var(--ds-text)]"
          style={textMuted}
        >
          Reports
        </button>
      </nav>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">Filter by branch</span>
          <select
            value={selectedBranch}
            onChange={(event) => rememberBranch(event.target.value)}
            disabled={branchesLoading || branchesError}
            className="h-[30px] min-w-[112px] appearance-none rounded-md py-1 pl-3 pr-7 text-[11px] outline-none focus:ring-1 focus:ring-[var(--ds-accent)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <option value="">All branches</option>
            {(branches ?? []).map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
            style={textMuted}
          />
        </label>

        <label className="relative">
          <span className="sr-only">Filter by reporting period</span>
          <select
            value={period}
            onChange={(event) =>
              setPeriod(Number(event.target.value) as ReportingPeriod)
            }
            className="h-[30px] min-w-[125px] appearance-none rounded-md py-1 pl-3 pr-7 text-[11px] outline-none focus:ring-1 focus:ring-[var(--ds-accent)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <CalendarDays
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
            style={textMuted}
          />
        </label>
      </div>

      {/* Guest experience heading */}
      <section className="mb-4 mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="text-[15px] font-semibold tracking-tight"
            style={textPrimary}
          >
            Guest experience
          </h1>
          <p className="mt-1 text-[12px]" style={textMuted}>
            How guests rated their visits over the last {period} days.
          </p>
        </div>

        <label className="relative">
          <span className="sr-only">Chart configuration</span>
          <select
            value={chartMetric}
            onChange={(event) =>
              setChartMetric(event.target.value as ChartMetric)
            }
            className="h-[30px] min-w-[112px] appearance-none rounded-md py-1 pl-3 pr-7 text-[11px] outline-none focus:ring-1 focus:ring-[var(--ds-accent)]"
            style={{
              ...insetStyle,
              color: 'var(--ds-text-2)',
            }}
          >
            <option value="rating">Average rating</option>
            <option value="feedback">Feedback count</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2"
            style={textMuted}
          />
        </label>
      </section>

      {/* Main performance panel */}
      <section
        className="grid min-w-0 grid-cols-1 overflow-hidden lg:grid-cols-[1fr_1fr]"
        style={panelStyle}
      >
        {/* Left: KPIs and vertical chart */}
        <div className="min-w-0 p-4 sm:p-5">
          <div
            className="grid grid-cols-3 divide-x"
            style={{ border: '1px solid var(--ds-border)' }}
          >
            <div className="min-w-0 px-3 py-4 sm:px-4">
              <p
                className="truncate font-mono text-[9px] uppercase tracking-[0.07em]"
                style={textMuted}
              >
                Avg. rating
              </p>
              <p
                className="mt-2 whitespace-nowrap text-[22px] font-semibold leading-none tracking-tight tabular-nums sm:text-[25px]"
                style={textPrimary}
              >
                {summaryLoading
                  ? '—'
                  : summary?.averageRating != null
                    ? `${summary.averageRating.toFixed(1)} / 5`
                    : '—'}
              </p>
              <p className="mt-2 text-[10px]" style={textMuted}>
                Customer rating
              </p>
            </div>

            <div
              className="min-w-0 px-3 py-4 sm:px-4"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <p
                className="truncate font-mono text-[9px] uppercase tracking-[0.07em]"
                style={textMuted}
              >
                Total feedback
              </p>
              <p
                className="mt-2 text-[22px] font-semibold leading-none tracking-tight tabular-nums sm:text-[25px]"
                style={textPrimary}
              >
                {summaryLoading ? '—' : (summary?.total ?? 0).toLocaleString()}
              </p>
              <p className="mt-2 text-[10px]" style={textMuted}>
                Responses in period
              </p>
            </div>

            <div
              className="min-w-0 px-3 py-4 sm:px-4"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <p
                className="truncate font-mono text-[9px] uppercase tracking-[0.07em]"
                style={textMuted}
              >
                Positive sentiment
              </p>
              <p
                className="mt-2 text-[22px] font-semibold leading-none tracking-tight tabular-nums sm:text-[25px]"
                style={textPrimary}
              >
                {summaryLoading
                  ? '—'
                  : positivePercentage !== null
                    ? `${positivePercentage}%`
                    : '—'}
              </p>
              <p className="mt-2 text-[10px]" style={textMuted}>
                4–5 star ratings
              </p>
            </div>
          </div>

          {summaryError && (
            <p
              className="mt-2 text-[11px]"
              style={{ color: 'var(--ds-danger-text)' }}
            >
              Unable to load the performance summary.
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1 text-[10px]" style={textMuted}>
            <span>{(summary?.total ?? 0).toLocaleString()} responses</span>
            <span>·</span>
            <span>{sortedBranches.length} branches</span>
            <span>·</span>
            <span>Last {period} days</span>
          </div>

          {/* Vertical branch chart */}
          <div className="mt-5">
            {branchStatsLoading ? (
              <div
                className="h-[235px] animate-pulse rounded-sm"
                style={{ background: 'var(--ds-hover)' }}
              />
            ) : branchStatsError ? (
              <div
                className="flex h-[235px] items-center justify-center text-xs"
                style={textMuted}
              >
                Unable to load branch performance.
              </div>
            ) : sortedBranches.length === 0 ? (
              <div
                className="flex h-[235px] flex-col items-center justify-center gap-2 text-center"
                style={textMuted}
              >
                <GitBranch className="h-5 w-5" />
                <p className="text-xs">No branch data for this period.</p>
              </div>
            ) : (
              <div className="flex h-[235px] min-w-0 gap-3">
                <div className="flex h-[190px] flex-col justify-between pb-0 text-right text-[10px] tabular-nums" style={textMuted}>
                  {chartMetric === 'rating'
                    ? ['5.0', '4.0', '3.0', '2.0', '1.0', '0.0'].map((label) => (
                        <span key={label}>{label}</span>
                      ))
                    : [
                        String(chartMaximum),
                        String(Math.round(chartMaximum * 0.8)),
                        String(Math.round(chartMaximum * 0.6)),
                        String(Math.round(chartMaximum * 0.4)),
                        String(Math.round(chartMaximum * 0.2)),
                        '0',
                      ].map((label, index) => (
                        <span key={`${label}-${index}`}>{label}</span>
                      ))}
                </div>

                <div className="relative min-w-0 flex-1">
                  <div className="absolute inset-x-0 top-0 flex h-[190px] flex-col justify-between">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <div
                        key={index}
                        className="w-full border-t"
                        style={{ borderColor: 'var(--ds-border)' }}
                      />
                    ))}
                  </div>

                  <div className="relative z-[1] flex h-[190px] items-end justify-around gap-2 px-1">
                    {sortedBranches.map((branch, index) => {
                      const value = chartValues[index];
                      const height = Math.max(
                        value > 0 ? 2 : 0,
                        (value / chartMaximum) * 190,
                      );

                      return (
                        <div
                          key={branch.branchId}
                          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                        >
                          <span
                            className="mb-1 text-[10px] tabular-nums"
                            style={textSecondary}
                          >
                            {chartMetric === 'rating'
                              ? branch.averageRating != null
                                ? branch.averageRating.toFixed(1)
                                : '—'
                              : branch.count}
                          </span>
                          <div
                            className="w-full max-w-[34px] transition-all"
                            style={{
                              height: `${height}px`,
                              background:
                                chartMetric === 'rating'
                                  ? chartColors[index % chartColors.length]
                                  : '#414052',
                            }}
                            title={`${branch.branchName}: ${value}`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex justify-around gap-2">
                    {sortedBranches.map((branch) => (
                      <span
                        key={branch.branchId}
                        className="min-w-0 flex-1 truncate text-center text-[9px]"
                        style={textMuted}
                        title={branch.branchName}
                      >
                        {branch.branchName}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Branch leaderboard */}
        <div
          className="min-w-0 border-t p-4 sm:p-5 lg:border-l lg:border-t-0"
          style={{ borderColor: 'var(--ds-border)' }}
        >
          <h2 className="text-[13px] font-medium" style={textSecondary}>
            Branch leaderboard
          </h2>

          {branchStatsLoading ? (
            <div className="mt-5 space-y-3">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-11 animate-pulse"
                  style={{ background: 'var(--ds-hover)' }}
                />
              ))}
            </div>
          ) : branchStatsError ? (
            <div
              className="flex min-h-[250px] items-center justify-center text-xs"
              style={textMuted}
            >
              Unable to load branch leaderboard.
            </div>
          ) : sortedBranches.length === 0 ? (
            <div
              className="flex min-h-[250px] items-center justify-center text-center text-xs"
              style={textMuted}
            >
              No branch feedback available for this period.
            </div>
          ) : (
            <>
              <div className="mt-4">
                {sortedBranches.map((branch, index) => (
                  <div
                    key={branch.branchId}
                    className="grid min-h-[55px] grid-cols-[22px_14px_minmax(0,1fr)_auto_auto] items-center gap-2 border-b px-1"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    <span className="text-[11px] tabular-nums" style={textMuted}>
                      {index + 1}.
                    </span>

                    <span
                      className="h-3.5 w-3.5 rounded-[4px]"
                      style={{
                        background: chartColors[index % chartColors.length],
                      }}
                    />

                    <span
                      className="truncate text-[12px]"
                      style={textSecondary}
                    >
                      {branch.branchName}
                    </span>

                    <span
                      className="whitespace-nowrap text-[10px] tabular-nums sm:text-[11px]"
                      style={textMuted}
                    >
                      {branch.count.toLocaleString()} reviews
                    </span>

                    <span
                      className="whitespace-nowrap text-[11px] font-semibold tabular-nums"
                      style={textPrimary}
                    >
                      {branch.averageRating != null
                        ? `${branch.averageRating.toFixed(1)} / 5`
                        : '—'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-7 flex justify-center">
                <Link
                  href="/dashboard/branches"
                  className="inline-flex h-[30px] items-center rounded-md px-4 text-[11px] transition-colors hover:bg-[var(--ds-hover)]"
                  style={{
                    ...insetStyle,
                    color: 'var(--ds-text-2)',
                  }}
                >
                  View branches
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Sentiment breakdown */}
      <section className="mt-6">
        <h2 className="text-[14px] font-semibold" style={textPrimary}>
          Sentiment breakdown
        </h2>
        <p className="mt-1 text-[12px]" style={textMuted}>
          Based on the available customer feedback data.
        </p>

        <div
          className="mt-3 border p-3"
          style={{
            ...panelStyle,
            borderStyle: 'dashed',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px]" style={textSecondary}>
              Positive, neutral and negative sentiment percentages are not
              currently returned by the analytics API.
            </p>
            <Link
              href="/dashboard/ai"
              className="shrink-0 text-[11px] font-medium hover:underline"
              style={{ color: 'var(--ds-accent-text)' }}
            >
              View AI insights →
            </Link>
          </div>
        </div>
      </section>

      {/* Recent feedback */}
      <section id="recent-feedback" className="mt-6">
        <h2 className="text-[14px] font-semibold" style={textPrimary}>
          Recent feedback
        </h2>

        {recentLoading ? (
          <div className="mt-2 space-y-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-9 animate-pulse"
                style={{ background: 'var(--ds-hover)' }}
              />
            ))}
          </div>
        ) : recentError ? (
          <p className="mt-3 text-xs" style={textMuted}>
            Unable to load recent feedback. Please refresh the page.
          </p>
        ) : recent.length === 0 ? (
          <div
            className="mt-2 flex min-h-[65px] items-center gap-2 border-b text-xs"
            style={{
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text-3)',
            }}
          >
            <MessageSquare className="h-4 w-4" />
            No feedback has been submitted in this period.
          </div>
        ) : (
          <div className="mt-1">
            {recent.map((feedback) => (
              <article
                key={feedback.id}
                className="grid min-h-[39px] grid-cols-1 items-center gap-2 border-b py-2 sm:grid-cols-[minmax(0,1fr)_auto_auto_auto]"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                <p
                  className="min-w-0 truncate text-[12px]"
                  style={textPrimary}
                  title={feedback.comment ?? ''}
                >
                  {feedback.comment ||
                    'Rating only — no written comment.'}
                </p>

                <span className="text-[11px]" style={textMuted}>
                  {branchNames.get(feedback.branchId) ?? 'Branch'}
                </span>

                <span className="inline-flex items-center gap-1 text-[11px]" style={textSecondary}>
                  <Star
                    className="h-3 w-3"
                    style={{
                      fill: 'var(--ds-amber-text)',
                      color: 'var(--ds-amber-text)',
                    }}
                  />
                  {feedback.rating.toFixed(1)}
                </span>

                <span className="text-[11px]" style={textMuted}>
                  {formatDate(feedback.createdAt)}
                </span>
              </article>
            ))}
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <Link
            href="/dashboard/feedback"
            className="text-[11px] font-medium hover:underline"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            View all feedback →
          </Link>
        </div>
      </section>

      <p className="mt-5 text-center text-[10px]" style={textMuted}>
        Dashboard figures reflect the selected branch and reporting period.
      </p>
    </div>
  );
}