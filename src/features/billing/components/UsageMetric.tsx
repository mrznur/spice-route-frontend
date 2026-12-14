import { StatusBadge } from '@/components/ui/status-badge';

interface UsageMetricProps {
  label: string;
  used: number;
  limit: number | null;
}

export function UsageMetric({ label, used, limit }: UsageMetricProps) {
  const isUnlimited = limit === null;

  const percentage = isUnlimited
    ? 0
    : limit > 0
      ? Math.min((used / limit) * 100, 100)
      : used > 0
        ? 100
        : 0;

  const status =
    isUnlimited || percentage < 50
      ? 'normal'
      : percentage < 80
        ? 'info'
        : percentage < 100
          ? 'warning'
          : 'limit';

  const statusConfig = {
    normal: { label: 'Within limit', variant: 'active' as const },
    info: { label: 'Usage growing', variant: 'pending' as const },
    warning: { label: 'Near limit', variant: 'pending' as const },
    limit: { label: 'Limit reached', variant: 'inactive' as const },
  };

  const config = statusConfig[status];

  const progressColor =
    status === 'limit'
      ? 'var(--ds-red)'
      : status === 'warning'
        ? 'var(--ds-amber)'
        : status === 'info'
          ? 'var(--ds-accent-bright)'
          : 'var(--ds-green)';

  return (
    <div
      className="rounded-lg p-3.5 space-y-3 transition-colors"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-xs font-semibold tracking-wide"
          style={{ color: 'var(--ds-text-2)' }}
        >
          {label}
        </span>
        <StatusBadge variant={config.variant} label={config.label} />
      </div>

      <div className="flex items-baseline gap-1.5">
        <span
          className="text-2xl font-semibold tracking-tight tabular-nums"
          style={{ color: 'var(--ds-text)' }}
        >
          {used.toLocaleString('en-BD')}
        </span>
        <span
          className="text-xs"
          style={{ color: 'var(--ds-text-3)' }}
        >
          / {isUnlimited ? 'Unlimited' : limit.toLocaleString('en-BD')}
        </span>
      </div>

      {!isUnlimited ? (
        <div className="space-y-2">
          <div
            className="h-2 w-full overflow-hidden rounded-full"
            style={{ background: 'var(--ds-hover)' }}
            role="progressbar"
            aria-label={`${label} usage`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percentage)}
            aria-valuetext={`${used.toLocaleString('en-BD')} of ${limit.toLocaleString('en-BD')} ${label.toLowerCase()} used (${Math.round(percentage)}%)`}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percentage}%`,
                background: progressColor,
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[11px]"
              style={{ color: 'var(--ds-text-3)' }}
            >
              {Math.round(percentage)}% used
            </span>

            <span
              className="text-[11px] font-medium tabular-nums"
              style={{ color: 'var(--ds-text-2)' }}
            >
              {Math.max(limit - used, 0).toLocaleString('en-BD')} remaining
            </span>
          </div>
        </div>
      ) : (
        <p
          className="text-[11px]"
          style={{ color: 'var(--ds-text-3)' }}
        >
          No usage limit on this plan
        </p>
      )}
    </div>
  );
}
