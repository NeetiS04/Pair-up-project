import { Star } from 'lucide-react';

const StarRating = ({ rating = 0, count, size = 15, interactive = false, onChange }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
        {stars.map((value) => {
          const filled = value <= Math.round(rating);
          return (
            <button
              key={value}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange && onChange(value)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: interactive ? 'pointer' : 'default',
                display: 'inline-flex',
              }}
              aria-label={`${value} star`}
            >
              <Star
                size={size}
                fill={filled ? '#F59E0B' : 'none'}
                color={filled ? '#F59E0B' : '#D1D5DB'}
              />
            </button>
          );
        })}
      </div>
      {typeof count === 'number' && (
        <span style={{ fontSize: '0.82rem', color: 'var(--grey-500)', fontWeight: 500 }}>
          {rating > 0 ? rating.toFixed(1) : 'New'} ({count})
        </span>
      )}
    </div>
  );
};

export default StarRating;
