import { useState } from "react";
import "./RatingStars.css";

/**
 * RatingStars Component
 * Interactive star rating display and selection
 * 
 * Props:
 * - rating: Current rating (0-5)
 * - onRate: Callback function when rating is selected
 * - readonly: If true, stars are not interactive
 * - size: 'small', 'medium', 'large'
 */
const RatingStars = ({ rating = 0, onRate, readonly = false, size = "medium" }) => {
  const [hoverRating, setHoverRating] = useState(0);

  const displayRating = hoverRating || rating;
  const stars = [1, 2, 3, 4, 5];

  const handleRate = (value) => {
    if (!readonly && onRate) {
      onRate(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (!readonly) {
      setHoverRating(value);
    }
  };

  const handleMouseLeave = () => {
    setHoverRating(0);
  };

  return (
    <div className={`rating-stars ${size} ${readonly ? "readonly" : ""}`}>
      <div className="stars-container">
        {stars.map((num) => (
          <button
            key={num}
            className={`star-btn ${num <= displayRating ? "active" : "inactive"}`}
            onClick={() => handleRate(num)}
            onMouseEnter={() => handleMouseEnter(num)}
            onMouseLeave={handleMouseLeave}
            disabled={readonly}
            title={`Rate ${num} star${num !== 1 ? "s" : ""}`}
            type="button"
          >
            <span className="star-icon">★</span>
          </button>
        ))}
      </div>

      <div className="rating-display">
        <span className="rating-value">
          {rating > 0 ? `${rating.toFixed(1)}/5` : "No rating"}
        </span>
      </div>
    </div>
  );
};

export default RatingStars;
