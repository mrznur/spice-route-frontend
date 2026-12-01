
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
    <div className="space-y-2">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            aria-label={`${rateStarsText} ${star}`}
            aria-pressed={value === star}
            className="transition-transform active:scale-95 focus:outline-none"
          >
            <Star
              className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors ${
                star <= display ? 'fill-current' : ''
              }`}
              style={{
                color:
                  star <= display
                    ? ratingColors[display]
                    : '#666666',
              }}
            />
          </button>
        ))}
      </div>

      <div className="h-5">
        {display > 0 && (
          <span
            className="text-sm font-semibold"
            style={{ color: ratingColors[display] }}
          >
            {labels[display]}
          </span>
        )}

        {error && display === 0 && (
          <span className="text-sm" style={{ color: '#EF4444' }}>
            {selectRatingText}
          </span>
        )}
      </div>
    </div>
  );
}
