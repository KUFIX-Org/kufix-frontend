import { Star } from 'lucide-react';

export default function RatingStars({ rating, size = 14 }) {
  const value = Number(rating);
  const score = Number.isFinite(value) ? Math.max(0, Math.min(5, Math.round(value))) : 0;

  return (
    <span className="rating-stars" role="img" aria-label={`${score} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          fill={index < score ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
