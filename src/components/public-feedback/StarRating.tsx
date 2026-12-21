
import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  onChange: (value: number) => void;
  error?: boolean;
  labels: string[];
  selectRatingText: string;
  rateStarsText: string;
}

const ratingColors = [
  '',
  '#EF4444',
  '#F97316',
  '#EAB308',
  '#22C55E',
  '#16A34A',
];

export default function StarRating({
  value,
  onChange,
  error,
  labels,
  selectRatingText,
  rateStarsText,
}: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="space-y-3">
      <div
        className="flex items-center gap-2"
        role="group"
        aria-label={rateStarsText}
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= display;
          const color = active ? ratingColors[display] : '#D8D7DF';

          return (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              onClick={() => onChange(star)}
              aria-label={`${rateStarsText} ${star}`}
              aria-pressed={value === star}
              className="flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-150 hover:scale-105 hover:bg-[var(--ds-cream-muted)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-accent)] focus-visible:ring-offset-2 sm:h-14 sm:w-14"
            >
              <Star
                aria-hidden="true"
                className="h-8 w-8 transition-colors duration-150 sm:h-9 sm:w-9"
                fill={active ? color : 'none'}
                strokeWidth={active ? 1.8 : 1.6}
                style={{ color }}
              />
            </button>
          );
        })}
      </div>

      <div className="min-h-5" aria-live="polite">
        {display > 0 && (
          <span
            className="text-sm font-semibold"
            style={{ color: ratingColors[display] }}
          >
            {labels[display]}
          </span>
        )}

        {error && display === 0 && (
          <span className="text-sm font-medium text-[var(--ds-red-text)]">
            {selectRatingText}
          </span>
        )}
      </div>
    </div>
  );
}
