
import { CheckCircle2 } from 'lucide-react';
import FeedbackFooter from './FeedbackFooter';

interface FeedbackSuccessProps {
  tableLabel: string;
  isBengali: boolean;
  thankYouText: string;
  feedbackReceivedText: string;
  receivedEndText: string;
  poweredByText: string;
}

const bengaliFont = {
  fontFamily: "'Noto Sans Bengali Variable', 'Inter', sans-serif",
};

export default function FeedbackSuccess({
  tableLabel,
  isBengali,
  thankYouText,
  feedbackReceivedText,
  receivedEndText,
  poweredByText,
}: FeedbackSuccessProps) {
  return (
    <section
      lang={isBengali ? 'bn' : 'en'}
      className="w-full max-w-md rounded-2xl border border-[var(--ds-border)] bg-white px-6 py-9 text-center shadow-sm sm:px-8"
      style={isBengali ? bengaliFont : undefined}
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--ds-green-muted)]">
        <CheckCircle2
          className="h-10 w-10 text-[var(--ds-green-text)]"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      <h1 className="mb-3 text-2xl font-bold tracking-tight text-[var(--ds-text)]">
        {thankYouText}
      </h1>

      <p className="text-sm leading-7 text-[var(--ds-text-2)]">
        {feedbackReceivedText}{' '}
        <span className="font-semibold text-[var(--ds-text)]">
          {tableLabel}
        </span>{' '}
        {receivedEndText}
      </p>

      <div className="mt-8 border-t border-[var(--ds-border)] pt-6">
        <FeedbackFooter poweredByText={poweredByText} />
      </div>
    </section>
  );
}
