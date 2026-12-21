
import Image from 'next/image';

interface FeedbackFooterProps {
  poweredByText: string;
}

const DEFAULT_LOGO = '/spice-route-logo.webp';

export default function FeedbackFooter({
  poweredByText,
}: FeedbackFooterProps) {
  return (
    <footer className="flex items-center justify-center gap-2">
      <div className="relative h-5 w-5 overflow-hidden rounded">
        <Image
          src={DEFAULT_LOGO}
          alt="Spice Route"
          fill
          sizes="20px"
          unoptimized
          className="object-contain"
        />
      </div>

      <span className="text-xs font-medium text-[var(--ds-text-3)]">
        {poweredByText}
      </span>
    </footer>
  );
}
