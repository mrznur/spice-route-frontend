import { Eye, User, UserX } from 'lucide-react';

import { formatDate } from '@/lib/utils';
import type { FeedbackResponse } from '@/types';

import {
  LANG_LABEL,
  ratingColor,
  StarRow,
} from './FeedbackDetailsDialog';

type FeedbackTableProps = {
  feedbacks: FeedbackResponse[];
  branchNameById: Record<string, string>;
  onSelect: (feedback: FeedbackResponse) => void;
};

export function FeedbackTable({
  feedbacks,
  branchNameById,
  onSelect,
}: FeedbackTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr
            style={{
              background: 'var(--ds-elevated)',
              borderBottom: '1px solid var(--ds-border)',
            }}
          >
            {[
              'Customer',
              'Feedback',
              'Branch / Table',
              'Rating',
              'Language',
              'Received',
              '',
            ].map((heading, index) => (
              <th
                key={`${heading}-${index}`}
                className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {feedbacks.map((feedback) => (
            <tr
              key={feedback.id}
              className="transition-colors hover:bg-[var(--ds-elevated)]"
              style={{ borderBottom: '1px solid var(--ds-border)' }}
            >
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full"
                    style={{
                      background: 'var(--ds-elevated)',
                      color: 'var(--ds-text-2)',
                    }}
                  >
                    {feedback.anonymous ? (
                      <UserX className="h-3.5 w-3.5" />
                    ) : (
                      <User className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p
                      className="max-w-[150px] truncate text-xs font-medium"
                      style={{ color: 'var(--ds-text)' }}
                    >
                      {feedback.anonymous
                        ? 'Anonymous'
                        : feedback.customerName || 'Customer'}
                    </p>
                    {!feedback.anonymous && feedback.customerPhone && (
                      <p
                        className="mt-0.5 text-[10px]"
                        style={{ color: 'var(--ds-text-3)' }}
                      >
                        {feedback.customerPhone}
                      </p>
                    )}
                  </div>
                </div>
              </td>

              <td className="max-w-[260px] px-4 py-3.5">
                <p
                  className="line-clamp-2 text-xs leading-relaxed"
                  style={{ color: 'var(--ds-text-2)' }}
                >
                  {feedback.comment || 'Rating only — no comment'}
                </p>
              </td>

              <td className="px-4 py-3.5">
                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--ds-text)' }}
                >
                  {branchNameById[feedback.branchId] || '—'}
                </p>
                <p
                  className="mt-0.5 text-[10px]"
                  style={{ color: 'var(--ds-text-3)' }}
                >
                  {feedback.tableLabel || 'Table unavailable'}
                </p>
              </td>

              <td className="px-4 py-3.5">
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: ratingColor(feedback.rating) }}
                  >
                    {feedback.rating}.0
                  </span>
                  <StarRow rating={feedback.rating} />
                </div>
              </td>

              <td className="px-4 py-3.5">
                <span
                  className="rounded px-2 py-1 text-[10px]"
                  style={{
                    background: 'var(--ds-elevated)',
                    color: 'var(--ds-text-2)',
                  }}
                >
                  {LANG_LABEL[feedback.language] || feedback.language}
                </span>
              </td>

              <td
                className="whitespace-nowrap px-4 py-3.5 text-xs"
                style={{ color: 'var(--ds-text-3)' }}
              >
                {formatDate(feedback.createdAt)}
              </td>

              <td className="px-4 py-3.5 text-right">
                <button
                  type="button"
                  onClick={() => onSelect(feedback)}
                  aria-label="View feedback details"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:border-[var(--ds-accent)] hover:text-[var(--ds-accent-text)]"
                  style={{
                    color: 'var(--ds-text-2)',
                    border: '1px solid var(--ds-border)',
                  }}
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
