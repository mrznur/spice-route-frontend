import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between', className)}
      style={{ borderColor: 'var(--ds-border)' }}
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]" style={{ color: 'var(--ds-text)' }}>
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm mt-1 leading-6" style={{ color: 'var(--ds-text-2)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0">{actions}</div>}
    </div>
  );
}
