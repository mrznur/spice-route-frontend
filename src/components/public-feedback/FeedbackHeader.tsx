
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
  const logoSrc =
    logoFailed || !logoUrl?.trim()
      ? DEFAULT_LOGO
      : logoUrl;

  return (
    <div
      className="rounded-xl p-5 text-center"
      style={{
        background: '#0A0A0A',
        border: '1px solid #1C1210',
      }}
    >
      <div
        className="relative inline-flex items-center justify-center w-14 h-14 rounded-lg mb-3 overflow-hidden"
      >
        <Image
          src={logoSrc}
          alt={`${restaurantName} logo`}
          fill
          sizes="56px"
          unoptimized
          onError={onLogoError}
          className="object-contain p-1"
        />
      </div>

      <h1
        className="text-lg font-semibold"
        style={{ color: '#F5EDE8' }}
      >
        {restaurantName}
      </h1>

      <div
        className="flex items-center justify-center gap-3 mt-1.5 text-sm"
        style={{ color: '#888' }}
      >
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {branchName}
        </span>

        <span>·</span>

        <span className="flex items-center gap-1">
          <Table2 className="h-3.5 w-3.5" />
          {tableLabel}
        </span>
      </div>
    </div>
  );
}
