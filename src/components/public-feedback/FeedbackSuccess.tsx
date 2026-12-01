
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
    <div
      lang={isBengali ? 'bn' : 'en'}
      className="w-full max-w-sm rounded-xl p-8 text-center"
      style={{
        background: '#0A0A0A',
        border: '1px solid #1C1210',
        ...(isBengali ? bengaliFont : {}),
      }}
    >
      <div
        className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-5"
        style={{ background: 'rgba(34,197,94,0.10)' }}
      >
        <CheckCircle2
          className="h-8 w-8"
          style={{ color: '#86EFAC' }}
        />
      </div>

      <h1
        className="text-xl font-semibold mb-2"
        style={{ color: '#F5EDE8' }}
      >
        {thankYouText}
      </h1>

      <p className="text-sm" style={{ color: '#888' }}>
        {feedbackReceivedText}{' '}
        <span
          className="font-medium"
          style={{ color: '#F5EDE8' }}
        >
          {tableLabel}
        </span>{' '}
        {receivedEndText}
      </p>

      <div
        className="mt-5 pt-5"
        style={{ borderTop: '1px solid #1C1210' }}
      >
        <FeedbackFooter poweredByText={poweredByText} />
      </div>
    </div>
  );
}
