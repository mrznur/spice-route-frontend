'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  Cell,
  LabelList,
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

interface AnalyticsChartProps {
  data: Array<{
    branchName: string;
    averageRating: number;
    count: number;
  }>;
}

function getRatingColor(rating: number) {
  if (rating >= 4) return 'var(--ds-green)';
  if (rating >= 3) return 'var(--ds-amber)';
  return 'var(--ds-red)';
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  if (!data?.length) return null;

  const sortedData = [...data].sort(
    (a, b) => b.averageRating - a.averageRating
  );

  const chartHeight = Math.max(
    230,
    Math.min(500, sortedData.length * 58 + 55)
  );

  const totalResponses = sortedData.reduce(
    (total, branch) => total + branch.count,
    0
  );

  return (
    <div className="w-full min-w-0">
      <div className="mb-5 grid grid-cols-2 gap-3">
        <div
          className="rounded-lg px-3 py-3"
          style={{
            background: 'var(--ds-elevated)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <p
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ds-text-3)' }}
          >
            Branches compared
          </p>
          <p
            className="mt-1 text-xl font-bold tabular-nums"
            style={{ color: 'var(--ds-text)' }}
          >
            {sortedData.length}
          </p>
        </div>

        <div
          className="rounded-lg px-3 py-3"
          style={{
            background: 'var(--ds-elevated)',
            border: '1px solid var(--ds-border)',
          }}
        >
          <p
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--ds-text-3)' }}
          >
            Total responses
          </p>
          <p
            className="mt-1 text-xl font-bold tabular-nums"
            style={{ color: 'var(--ds-text)' }}
          >
            {totalResponses.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-xs font-semibold"
          style={{ color: 'var(--ds-text-2)' }}
        >
          Average customer rating
        </span>

        <div className="flex flex-wrap items-center gap-3">
          {[
            { label: 'Excellent', color: 'var(--ds-green)' },
            { label: 'Average', color: 'var(--ds-amber)' },
            { label: 'Low', color: 'var(--ds-red)' },
          ].map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 text-[10px]"
              style={{ color: 'var(--ds-text-3)' }}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: item.color }}
              />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="w-full min-w-0" style={{ height: chartHeight }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ top: 8, right: 34, left: 0, bottom: 8 }}
            barCategoryGap="32%"
          >
            <CartesianGrid
              vertical
              horizontal={false}
              stroke="var(--ds-border)"
              strokeDasharray="3 5"
            />

            <XAxis
              type="number"
              tick={{ fill: 'var(--ds-text-3)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tickMargin={10}
            />

            <YAxis
              type="category"
              dataKey="branchName"
              tick={{
                fill: 'var(--ds-text-2)',
                fontSize: 11,
              }}
              tickFormatter={(value: string) =>
                value.length > 14 ? `${value.slice(0, 12)}…` : value
              }
              axisLine={false}
              tickLine={false}
              width={100}
              tickMargin={8}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'var(--ds-hover)' }}
              formatter={(value, _name, item) => [
                `${Number(value).toFixed(2)} / 5 · ${item.payload.count} responses`,
                'Average rating',
              ]}
              labelFormatter={(name) => name}
            />

            <Bar
              dataKey="averageRating"
              name="Average rating"
              radius={[0, 6, 6, 0]}
              maxBarSize={30}
              minPointSize={2}
              isAnimationActive
              animationDuration={650}
            >
              {sortedData.map((entry) => (
                <Cell
                  key={entry.branchName}
                  fill={getRatingColor(entry.averageRating)}
                />
              ))}

              <LabelList
                dataKey="averageRating"
                position="right"
                formatter={(value) => Number(value).toFixed(2)}
                fill="var(--ds-text-2)"
                fontSize={11}
                fontWeight={600}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
