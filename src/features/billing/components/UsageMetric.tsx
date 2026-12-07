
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

  return (
    <div
      className="rounded-md p-3 space-y-3"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium" style={{ color: 'var(--ds-text-2)' }}>
          {label}
        </span>
        <StatusBadge variant={config.variant} label={config.label} />
      </div>

      <div className="flex items-baseline gap-1">
        <span className="text-xl font-semibold tabular-nums" style={{ color: 'var(--ds-text)' }}>
          {used.toLocaleString('en-BD')}
        </span>
        <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
          / {isUnlimited ? 'Unlimited' : limit.toLocaleString('en-BD')}
        </span>
      </div>

      {!isUnlimited && (
        <>
          <div
            className="h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: 'var(--ds-hover)' }}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${percentage}%`,
                background:
                  status === 'limit'
                    ? 'var(--ds-red)'
                    : status === 'warning'
                      ? 'var(--ds-amber)'
                      : 'var(--ds-green)',
              }}
            />
          </div>

          <p className="text-[11px]" style={{ color: 'var(--ds-text-3)' }}>
            {Math.round(percentage)}% used
          </p>
        </>
      )}
    </div>
  );
}
