import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Users,
  DollarSign,
  Star,
  Heart,
  Share2,
  Calendar,
  AlertCircle,
  CheckCircle,
  Wifi,
  Home
} from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';
import { useUser } from '../../context/UserContext';
import { useReview } from '../../context/ReviewContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, getAmenityIcon } from '../../utils/helpers';
import ReviewSection from '../../components/Review/ReviewSection';
import BookingWidget from '../../components/Booking/BookingWidget';
import './PropertyDetail.css';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentProperty, getPropertyById, loading } = useProperty();
  const { saveProperty, removeSavedProperty, savedProperties } = useUser();
  const { getPropertyReviews, reviews } = useReview();
  const { user } = useAuth();

  const [selectedImage, setSelectedImage] = useState(0);
  const [showContactOwner, setShowContactOwner] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    getPropertyById(id);
    getPropertyReviews(id);
  }, [id]);

  useEffect(() => {
    if (currentProperty) {
      setIsSaved(savedProperties?.some((p) => p._id === currentProperty._id));
    }
  }, [currentProperty, savedProperties]);

  const handleSaveProperty = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      if (isSaved) {
        await removeSavedProperty(currentProperty._id);
      } else {
        await saveProperty(currentProperty._id);
      }
      setIsSaved(!isSaved);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading property...</p>
      </div>
    );
  }

  if (!currentProperty) {
    return (
      <div className="error-state">
        <p>Property not found</p>
      </div>
    );
  }

  const {
    title,
    description,
    images,
    pricePerDay,
    pricePerWeek,
    pricePerMonth,
    location,
    amenities,
    bedrooms,
    bathrooms,
    maxGuests,
    owner,
    averageRating,
    totalReviews,
    instantBooking,
    cancellationPolicy,
    minimumStay
  } = currentProperty;

  return (
    <div className="property-detail-page">
      <div className="gallery-section">
        <div className="main-image">
          <img src={images[selectedImage]?.url} alt={title} />
          {instantBooking && (
            <div className="instant-booking-badge">
              <CheckCircle size={18} />
              Instant Booking
            </div>
          )}
        </div>

        <div className="gallery-thumbnails">
          {images.map((image, index) => (
            <button
              key={index}
              className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
              onClick={() => setSelectedImage(index)}
            >
              <img src={image.url} alt={`${title} ${index + 1}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="detail-container">
        <div className="main-content">
          <div className="property-header">
            <div>
              <h1>{title}</h1>
              <div className="location-info">
                <MapPin size={18} />
                <span>
                  {location.address}, {location.city}, {location.state}
                </span>
              </div>
            </div>
            <div className="header-actions">
              <button
                className={`btn-save ${isSaved ? 'saved' : ''}`}
                onClick={handleSaveProperty}
              >
                <Heart size={20} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              <button className="btn-share">
                <Share2 size={20} />
              </button>
            </div>
          </div>

          <div className="property-stats">
            <div className="stat">
              <Users size={18} />
              <span>{maxGuests} guests</span>
            </div>
            <div className="stat">
              <Home size={18} />
              <span>
                {bedrooms} bed{bedrooms !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="stat">
              <Home size={18} />
              <span>
                {bathrooms} bath{bathrooms !== 1 ? 's' : ''}
              </span>
            </div>
            {averageRating > 0 && (
              <div className="stat">
                <Star size={18} fill="#fbbf24" color="#fbbf24" />
                <span>
                  {averageRating} ({totalReviews} reviews)
                </span>
              </div>
            )}
          </div>

          <div className="description-section">
            <h2>About this property</h2>
            <p>{description}</p>
          </div>

          <div className="amenities-section">
            <h2>Amenities</h2>
            <div className="amenities-grid">
              {amenities.map((amenity) => (
                <div key={amenity} className="amenity-item">
                  <span className="amenity-icon">{getAmenityIcon(amenity)}</span>
                  <span className="amenity-name">
                    {amenity.charAt(0).toUpperCase() + amenity.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="house-rules-section">
            <h2>House Rules</h2>
            <div className="rules-grid">
              <div className="rule-item">
                <Calendar size={18} />
                <div>
                  <h4>Minimum Stay</h4>
                  <p>{minimumStay} night{minimumStay !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="rule-item">
                <AlertCircle size={18} />
                <div>
                  <h4>Cancellation Policy</h4>
                  <p>{cancellationPolicy.charAt(0).toUpperCase() + cancellationPolicy.slice(1)}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="owner-section">
            <h2>Meet Your Host</h2>
            <div className="owner-card">
              <img src={owner?.profileImage} alt={owner?.fullName} />
              <div className="owner-info">
                <h3>{owner?.fullName}</h3>
                {owner?.rating > 0 && (
                  <div className="owner-rating">
                    <Star size={16} fill="#fbbf24" color="#fbbf24" />
                    <span>
                      {owner?.rating} ({owner?.totalReviews} reviews)
                    </span>
                  </div>
                )}
                <p>{owner?.bio || 'Verified host'}</p>
              </div>
              <button
                className="btn-contact"
                onClick={() => setShowContactOwner(!showContactOwner)}
              >
                Contact Host
              </button>
            </div>
          </div>

          <ReviewSection propertyId={id} reviews={reviews} />
        </div>

        <aside className="booking-sidebar">
          <BookingWidget property={currentProperty} />
        </aside>
      </div>
    </div>
  );
};

export default PropertyDetail;