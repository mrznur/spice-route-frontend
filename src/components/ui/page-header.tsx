import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex min-w-0 flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
      style={{ borderColor: 'var(--ds-border)' }}
    >
      <div className="min-w-0">
        <h1
          className="text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-3xl"
          style={{ color: 'var(--ds-text)' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 max-w-3xl text-sm leading-6" style={{ color: 'var(--ds-text-2)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {actions}
        </div>
      )}
    </header>
  );
}
