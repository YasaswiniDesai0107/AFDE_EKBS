import React, { useState } from 'react'
import { Star } from 'lucide-react'

export default function RatingStars({ rating, onRate, readonly = false, size = 20 }) {
  const [hovered, setHovered] = useState(0)

  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          className={`star transition-all ${(hovered || rating || 0) >= star ? 'filled' : ''}`}
          style={{ cursor: readonly ? 'default' : 'pointer', fontSize: size }}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
          onClick={() => !readonly && onRate && onRate(star)}
          disabled={readonly}
        >
          <Star size={size} className={(hovered || rating || 0) >= star ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
        </button>
      ))}
    </div>
  )
}
