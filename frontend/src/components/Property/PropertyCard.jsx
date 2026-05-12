import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Star, Heart } from 'lucide-react';
import { formatPrice } from '../../utils/helpers';
import './PropertyCard.css';

const PropertyCard = ({ property, onSave, onRemoveSave, isSaved }) => {
  const {
    _id,
    title,
    images,
    pricePerDay,
    location,
    bedrooms,
    bathrooms,
    maxGuests,
    averageRating,
    totalReviews,
    isFeatured
  } = property;

  return (
    <Link to={`/property/${_id}`} className="property-card">
      <div className="card-image-wrapper">
        <img
          src={images[0]?.url}
          alt={title}
          className="card-image"
        />
        {isFeatured && (
          <div className="featured-badge">Featured</div>
        )}
        <button
          className={`save-btn ${isSaved ? 'saved' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            isSaved ? onRemoveSave() : onSave();
          }}
        >
          <Heart
            size={18}
            fill={isSaved ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      <div className="card-content">
        <div className="card-header">
          <h3>{title.length > 30 ? title.substring(0, 30) + '...' : title}</h3>
          {averageRating > 0 && (
            <div className="rating-badge">
              <Star size={14} fill="#fbbf24" color="#fbbf24" />
              {averageRating}
            </div>
          )}
        </div>

        <div className="card-location">
          <MapPin size={14} />
          <span>{location.city}, {location.state}</span>
        </div>

        <div className="card-features">
          <div className="feature">
            <span className="feature-icon">🛏️</span>
            <span>{bedrooms} bed{bedrooms !== 1 ? 's' : ''}</span>
          </div>
          <div className="feature">
            <span className="feature-icon">🚿</span>
            <span>{bathrooms} bath{bathrooms !== 1 ? 's' : ''}</span>
          </div>
          <div className="feature">
            <Users size={14} />
            <span>{maxGuests} guests</span>
          </div>
        </div>

        <div className="card-footer">
          <div className="price">
            <span className="price-label">from</span>
            <span className="price-value">{formatPrice(pricePerDay)}/night</span>
          </div>
          <button className="btn-view" onClick={(e) => e.preventDefault()}>
            View →
          </button>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;