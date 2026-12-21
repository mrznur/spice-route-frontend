import { MessageSquare } from 'lucide-react';

import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';

type FeedbackErrorStateProps = {
  error: unknown;
  onRetry: () => void;
};

type FeedbackEmptyStateProps = {
  hasFilters: boolean;
  onClear: () => void;
};

export function FeedbackLoadingState({
  isLoading,
}: {
  isLoading: boolean;
}) {
  if (!isLoading) return null;

  return (
    <div
      className="overflow-hidden rounded-lg"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      {[1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="flex items-start gap-3 px-4 py-4"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeedbackErrorState({
  error,
  onRetry,
}: FeedbackErrorStateProps) {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-lg px-4 py-12 text-center"
      style={{
        background: 'var(--ds-surface)',
        border: '1px solid var(--ds-border)',
      }}
    >
      <MessageSquare
        className="h-7 w-7"
        style={{ color: 'var(--ds-text-3)' }}
      />
      <div>
        <p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>
          Could not load feedback
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--ds-text-3)' }}>
          {error instanceof Error
            ? error.message
            : 'Something went wrong while retrieving submissions.'}
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md px-3 py-2 text-xs font-medium"
        style={{
          background: 'var(--ds-accent)',
          color: 'white',
        }}
      >
        Retry
      </button>
    </div>
  );
}

export function FeedbackEmptyState({
  hasFilters,
  onClear,
}: FeedbackEmptyStateProps) {
  return (
    <EmptyState
      icon={<MessageSquare className="h-5 w-5" />}
      title="No feedback found"
      description={
        hasFilters
          ? 'No submissions match these filters. Try changing or clearing your filters.'
          : 'Customer submissions will appear here when they are received.'
      }
      action={
        hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium"
            style={{ color: 'var(--ds-accent-text)' }}
          >
            Clear filters
          </button>
        ) : undefined
      }
    />
  );
}
