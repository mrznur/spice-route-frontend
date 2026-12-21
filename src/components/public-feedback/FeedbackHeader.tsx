import Image from 'next/image';
import { MapPin, Table2 } from 'lucide-react';

interface FeedbackHeaderProps {
  restaurantName: string;
  branchName: string;
  tableLabel: string;
  logoUrl: string | null;
  brandColor: string;
  logoFailed: boolean;
  onLogoError: () => void;
}

const DEFAULT_LOGO = '/spice-route-logo.webp';

export default function FeedbackHeader({
  restaurantName,
  branchName,
  tableLabel,
  logoUrl,
  brandColor,
  logoFailed,
  onLogoError,
}: FeedbackHeaderProps) {
  const logoSrc = !logoFailed && logoUrl ? logoUrl : DEFAULT_LOGO;

  return (
    <header className="overflow-hidden rounded-2xl border border-[var(--ds-border)] bg-white shadow-sm">
      <div className="flex flex-col items-center px-6 pb-6 pt-7 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--ds-border)] bg-[var(--ds-surface)] p-2">
          <Image
            src={logoSrc}
            alt={`${restaurantName} logo`}
            width={80}
            height={80}
            className="h-full w-full object-contain"
            onError={onLogoError}
          />
        </div>

        <h1
          className="text-2xl font-bold tracking-tight"
          style={{ color: brandColor || 'var(--ds-text)' }}
        >
          {restaurantName}
        </h1>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-[var(--ds-text-2)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} className="shrink-0 text-[var(--ds-accent)]" />
            {branchName}
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Table2 size={15} className="shrink-0 text-[var(--ds-accent)]" />
            {tableLabel}
          </span>
        </div>
      </div>

      <div
        className="h-1 w-full"
        style={{ backgroundColor: brandColor || 'var(--ds-accent)' }}
      />
    </header>
  );
}