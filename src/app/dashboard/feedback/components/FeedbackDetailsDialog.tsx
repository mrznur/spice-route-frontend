import {
  Phone,
  Star,
  Table2,
  User,
  UserX,
} from 'lucide-react';

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatDate } from '@/lib/utils';
import type { FeedbackResponse } from '@/types';

export const LANG_LABEL: Record<string, string> = {
  en: 'English',
  bn: 'বাংলা',
  banglish: 'Banglish',
};

export const ratingColor = (rating: number) =>
  rating >= 4
    ? 'var(--ds-green-text)'
    : rating === 3
      ? 'var(--ds-amber-text)'
      : 'var(--ds-red-text)';

const ratingBg = (rating: number) =>
  rating >= 4
    ? 'var(--ds-green-muted)'
    : rating === 3
      ? 'var(--ds-amber-muted)'
      : 'var(--ds-red-muted)';

export function StarRow({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={size === 'md' ? 'h-4 w-4' : 'h-3 w-3'}
          style={{
            color:
              star <= rating
                ? ratingColor(rating)
                : 'var(--ds-text-disabled)',
            fill: star <= rating ? ratingColor(rating) : 'transparent',
          }}
        />
      ))}
    </div>
  );
}

export function FeedbackDetailDialog({
  feedback,
  branchName,
  onClose,
}: {
  feedback: FeedbackResponse;
  branchName: string;
  onClose: () => void;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg gap-0 overflow-y-auto rounded-xl border-[var(--ds-border)] bg-[var(--ds-surface)] p-0"
        style={{
          boxShadow: '0 20px 60px rgba(25,25,35,0.18)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 px-5 py-4"
          style={{ borderBottom: '1px solid var(--ds-border)' }}
        >
          <div>
            <DialogTitle
              className="text-sm font-semibold"
              style={{ color: 'var(--ds-text)' }}
            >
              Feedback details
            </DialogTitle>
            <DialogDescription
              className="mt-0.5 text-xs"
              style={{ color: 'var(--ds-text-3)' }}
            >
              Submission information
            </DialogDescription>
          </div>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Customer rating
              </p>
              <div className="mt-2">
                <StarRow rating={feedback.rating} size="md" />
              </div>
            </div>

            <div
              className="rounded-lg px-3 py-2 text-lg font-semibold tabular-nums"
              style={{
                background: ratingBg(feedback.rating),
                color: ratingColor(feedback.rating),
              }}
            >
              {feedback.rating}/5
            </div>
          </div>

          <div
            className="rounded-lg p-4"
            style={{
              background: 'var(--ds-elevated)',
              border: '1px solid var(--ds-border)',
            }}
          >
            <p
              className="mb-2 text-xs font-medium"
              style={{ color: 'var(--ds-text-3)' }}
            >
              Customer comment
            </p>
            {feedback.comment ? (
              <p
                className="whitespace-pre-wrap break-words text-sm leading-relaxed"
                style={{ color: 'var(--ds-text)' }}
              >
                {feedback.comment}
              </p>
            ) : (
              <p className="text-sm italic" style={{ color: 'var(--ds-text-3)' }}>
                Rating only — no comment provided.
              </p>
            )}
          </div>

          <div className="space-y-3">
            {([
              { label: 'Food', rating: feedback.foodRating, comment: feedback.foodComment },
              { label: 'Service', rating: feedback.serviceRating, comment: feedback.serviceComment },
              { label: 'Ambience', rating: feedback.ambienceRating, comment: feedback.ambienceComment },
            ] as const).filter(item => item.rating != null || item.comment).map(item => (
              <div key={item.label} className="rounded-lg border p-3" style={{ borderColor: 'var(--ds-border)' }}>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>{item.label}</p>
                  <p className="text-sm font-semibold tabular-nums" style={{ color: item.rating ? ratingColor(item.rating) : 'var(--ds-text-3)' }}>
                    {item.rating != null ? item.rating + '/5' : 'Not rated'}
                  </p>
                </div>
                {item.comment && <p className="mt-2 whitespace-pre-wrap break-words text-sm" style={{ color: 'var(--ds-text-2)' }}>{item.comment}</p>}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Customer
              </p>
              <div
                className="mt-1 flex items-center gap-2 text-sm"
                style={{ color: 'var(--ds-text)' }}
              >
                {feedback.anonymous ? (
                  <>
                    <UserX className="h-4 w-4" />
                    Anonymous
                  </>
                ) : (
                  <>
                    <User className="h-4 w-4" />
                    {feedback.customerName || 'Not provided'}
                  </>
                )}
              </div>
            </div>

            {!feedback.anonymous && (
              <div>
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Phone
                </p>
                <div
                  className="mt-1 flex items-center gap-2 text-sm"
                  style={{ color: 'var(--ds-text)' }}
                >
                  <Phone className="h-4 w-4" />
                  {feedback.customerPhone || 'Not provided'}
                </div>
              </div>
            )}

            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Branch
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--ds-text)' }}>
                {branchName || 'Branch information unavailable'}
              </p>
            </div>

            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Table
              </p>
              <div
                className="mt-1 flex items-center gap-2 text-sm"
                style={{ color: 'var(--ds-text)' }}
              >
                <Table2 className="h-4 w-4" />
                {feedback.tableLabel || 'Not available'}
              </div>
            </div>

            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Language
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--ds-text)' }}>
                {LANG_LABEL[feedback.language] || feedback.language || 'Unknown'}
              </p>
            </div>

            <div>
              <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                Submitted
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--ds-text)' }}>
                {formatDate(feedback.createdAt)}
              </p>
            </div>
          </div>
        </div>

        <div
          className="flex justify-end px-5 py-4"
          style={{ borderTop: '1px solid var(--ds-border)' }}
        >
          <DialogClose asChild>
            <button
              type="button"
              className="rounded-md px-4 py-2 text-xs font-medium"
              style={{
                background: 'var(--ds-accent)',
                color: 'white',
              }}
            >
              Close
            </button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
