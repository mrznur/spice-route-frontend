import { Star } from 'lucide-react';

type StarRatingProps = {
  rating: number;
  variant?: 'average' | 'distribution' | 'rating';
  size?: 'xs' | 'sm' | 'md';
  color?: string;
};

const SIZE: Record<NonNullable<StarRatingProps['size']>, string> = {
  xs: 'h-3 w-3',
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
};

/** Shared star presentation for averages, distributions and individual ratings. */
export function StarRating({
  rating,
  variant = 'rating',
  size = 'sm',
  color = 'var(--ds-accent-text)',
}: StarRatingProps) {
  const starSize = SIZE[size];
  const safeRating = Math.max(0, Math.min(5, Number.isFinite(rating) ? rating : 0));

  if (variant === 'distribution') {
    return (
      <Star
        className={starSize}
        aria-hidden="true"
        style={{ color: 'var(--ds-accent-text)', fill: 'transparent', strokeWidth: 1.8 }}
      />
    );
  }

  if (variant === 'average') {
    return (
      <span
        className={`relative inline-flex ${starSize}`}
        role="img"
        aria-label={`Average rating ${safeRating.toFixed(2)} out of 5`}
      >
        <Star
          className={`absolute inset-0 ${starSize}`}
          style={{ color: 'var(--ds-accent-text)', fill: 'transparent', strokeWidth: 1.8 }}
        />
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${(safeRating / 5) * 100}%` }}
        >
          <Star
            className={`${starSize} max-w-none`}
            style={{ color: 'var(--ds-accent-text)', fill: 'var(--ds-accent-text)' }}
          />
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${safeRating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={starSize}
          aria-hidden="true"
          style={{
            color: star <= safeRating ? color : 'var(--ds-text-disabled)',
            fill: star <= safeRating ? color : 'transparent',
            strokeWidth: 1.8,
          }}
        />
      ))}
    </span>
  );
}
