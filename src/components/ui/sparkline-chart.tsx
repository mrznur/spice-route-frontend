'use client';

import { useId } from 'react';
import { TrendingDown, TrendingUp, Minus, Star } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';

const tooltipStyle = {
  background: 'var(--ds-elevated)',
  border: '1px solid var(--ds-border-2)',
  borderRadius: 10,
  color: 'var(--ds-text)',
  fontSize: 12,
  padding: '10px 12px',
  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
};

export function SparklineChart({
  data,
}: {
  data: Array<{ d: string; avg: number }>;
}) {
  const gradientId = `dashboard-spark-${useId().replace(/:/g, '')}`;

  if (!data?.length) return null;

  const firstRating = data[0].avg;
  const latestRating = data[data.length - 1].avg;
  const change = latestRating - firstRating;

  const changeColor =
    change > 0
      ? 'var(--ds-green-text)'
      : change < 0
        ? 'var(--ds-red-text)'
        : 'var(--ds-text-2)';

  const ChangeIcon =
    change > 0 ? TrendingUp : change < 0 ? TrendingDown : Minus;

  const changeLabel =
    change > 0
      ? 'Improving'
      : change < 0
        ? 'Declining'
        : 'Stable';

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div
          className="relative overflow-hidden rounded-xl p-4"
          style={{
            background:
              'linear-gradient(120deg, var(--ds-accent-muted), rgba(122,14,34,0.025))',
            border: '1px solid var(--ds-border-2)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <p
              className="text-[10px] font-bold uppercase tracking-[0.15em]"
              style={{ color: 'var(--ds-text-2)' }}
            >
              Latest average rating
            </p>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                background: 'var(--ds-accent-muted)',
                color: 'var(--ds-accent-text)',
              }}
            >
              <Star className="h-4 w-4 fill-current" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span
              className="text-4xl font-bold leading-none tracking-tight tabular-nums sm:text-5xl"
              style={{ color: 'var(--ds-text)' }}
            >
              {latestRating.toFixed(2)}
            </span>
            <span
              className="text-sm font-medium"
              style={{ color: 'var(--ds-text-3)' }}
            >
              / 5.00
            </span>
          </div>

          <p
            className="mt-3 text-[11px]"
            style={{ color: 'var(--ds-text-3)' }}
          >
            Based on available customer ratings
          </p>
        </div>

        <div
          className="rounded-xl p-4"
          style={{
            background: 'var(--ds-elevated)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <p
            className="text-[10px] font-bold uppercase tracking-[0.15em]"
            style={{ color: 'var(--ds-text-2)' }}
          >
            Change across period
          </p>

          <div className="mt-3 flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{
                background:
                  change > 0
                    ? 'rgba(34,197,94,0.10)'
                    : change < 0
                      ? 'rgba(239,68,68,0.10)'
                      : 'var(--ds-hover)',
                color: changeColor,
              }}
            >
              <ChangeIcon className="h-5 w-5" />
            </div>

            <div>
              <p
                className="text-2xl font-bold leading-none tabular-nums"
                style={{ color: changeColor }}
              >
                {change > 0 ? '+' : ''}
                {change.toFixed(2)}
              </p>
              <p
                className="mt-1 text-[11px] font-medium"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {changeLabel}
              </p>
            </div>
          </div>

          <p
            className="mt-4 text-[11px]"
            style={{ color: 'var(--ds-text-3)' }}
          >
            First available rating compared with latest
          </p>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between gap-3">
        <p
          className="text-xs font-semibold"
          style={{ color: 'var(--ds-text-2)' }}
        >
          Rating history
        </p>
        <p
          className="text-[10px]"
          style={{ color: 'var(--ds-text-3)' }}
        >
          Scale: 0–5
        </p>
      </div>

      <div className="w-full min-w-0" style={{ height: 230 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 12, right: 12, left: -18, bottom: 2 }}
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--ds-accent-bright)"
                  stopOpacity={0.38}
                />
                <stop
                  offset="75%"
                  stopColor="var(--ds-accent-bright)"
                  stopOpacity={0.08}
                />
                <stop
                  offset="100%"
                  stopColor="var(--ds-accent-bright)"
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--ds-border)"
              strokeDasharray="4 5"
            />

            <XAxis
              dataKey="d"
              tick={{
                fill: 'var(--ds-text-3)',
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
              minTickGap={20}
              tickMargin={10}
            />

            <YAxis
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{
                fill: 'var(--ds-text-3)',
                fontSize: 10,
              }}
              axisLine={false}
              tickLine={false}
              width={28}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(label) => `Date: ${label}`}
              formatter={(value) => [
                `${Number(value).toFixed(2)} / 5`,
                'Average rating',
              ]}
            />

            <Area
              type="monotone"
              dataKey="avg"
              stroke="var(--ds-accent-bright)"
              strokeWidth={3}
              fill={`url(#${gradientId})`}
              connectNulls
              dot={{
                r: 3,
                fill: 'var(--ds-accent-bright)',
                stroke: 'var(--ds-elevated)',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: 'var(--ds-accent-bright)',
                stroke: 'var(--ds-text)',
                strokeWidth: 2,
              }}
              isAnimationActive
              animationDuration={650}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
