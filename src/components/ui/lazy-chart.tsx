'use client';

import { Suspense, lazy } from 'react';

const SparklineChart = lazy(() => import('./sparkline-chart').then(m => ({ default: m.SparklineChart })));
const AnalyticsChart = lazy(() => import('./analytics-chart').then(m => ({ default: m.AnalyticsChart })));

function ChartFallback() {
  return (
    <div className="h-32" style={{ background: 'var(--ds-surface)', border: '1px solid var(--ds-border)', borderRadius: '8px' }} />
  );
}

export function LazySparklineChart({ data }: { data: Array<{ d: string; avg: number }> }) {
  return (
    <Suspense fallback={<ChartFallback />}>
      <SparklineChart data={data} />
    </Suspense>
  );
}

export function LazyAnalyticsChart({ data }: { data: Array<{ branchName: string; averageRating: number; count: number }> }) {
  return (
    <Suspense fallback={<ChartFallback />}>
      <AnalyticsChart data={data} />
    </Suspense>
  );
}