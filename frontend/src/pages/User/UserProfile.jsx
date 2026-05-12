import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Mail, Phone, MapPin, Star, Edit, MessageSquare, Share2 } from 'lucide-react';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';
import { useReview } from '../../context/ReviewContext';
import './UserProfile.css';

const UserProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { getUserProfile, userProfile, loading } = useUser();
  const { getUserReviews, reviews } = useReview();
  const [activeTab, setActiveTab] = useState('about');

  useEffect(() => {
    if (userId) {
      getUserProfile(userId);
      getUserReviews(userId);
    }
  }, [userId]);

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="error-state">
        <p>User not found</p>
      </div>
    );
  }

  const isOwnProfile = currentUser?.id === userId;
  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating.overall, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="user-profile-page">
      <div className="profile-header">
        <div className="profile-background"></div>
        <div className="profile-content">
          <img
            src={userProfile.profileImage}
            alt={userProfile.fullName}
            className="profile-avatar"
          />
          <div className="profile-info">
            <h1>{userProfile.fullName}</h1>
            {userProfile.userType === 'owner' && (
              <span className="user-type-badge">Host</span>
            )}
            {userProfile.rating > 0 && (
              <div className="rating-info">
                <Star size={16} fill="#fbbf24" color="#fbbf24" />
                <span>{userProfile.rating} ({userProfile.totalReviews} reviews)</span>
              </div>
            )}
            <p className="bio">{userProfile.bio}</p>
          </div>

          <div className="profile-actions">
            {isOwnProfile ? (
              <button
                className="btn-primary"
                onClick={() => navigate('/account-settings')}
              >
                <Edit size={18} />
                Edit Profile
              </button>
            ) : (
              <>
                <button className="btn-primary">
                  <MessageSquare size={18} />
                  Message
                </button>
                <button className="btn-secondary">
                  <Share2 size={18} />
                  Share
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="profile-container">
        <div className="profile-tabs">
          <button
            className={`tab ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            About
          </button>
          <button
            className={`tab ${activeTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({reviews.length})
          </button>
          {userProfile.userType === 'owner' && (
            <button
              className={`tab ${activeTab === 'properties' ? 'active' : ''}`}
              onClick={() => setActiveTab('properties')}
            >
              Properties ({userProfile.propertyCount})
            </button>
          )}
        </div>

        <div className="profile-content-area">
          {activeTab === 'about' && (
            <div className="about-section">
              <div className="about-grid">
                <div className="about-card">
                  <h3>Contact Information</h3>
                  <div className="info-item">
                    <Mail size={18} />
                    <span>{userProfile.email}</span>
                  </div>
                  <div className="info-item">
                    <Phone size={18} />
                    <span>{userProfile.phone}</span>
                  </div>
                  {userProfile.address && (
                    <div className="info-item">
                      <MapPin size={18} />
                      <span>
                        {userProfile.address.street}, {userProfile.address.city},
                        {userProfile.address.state}
                      </span>
                    </div>
                  )}
                </div>

                <div className="about-card">
                  <h3>Profile Statistics</h3>
                  <div className="stats-grid">
                    <div className="stat">
                      <div className="stat-value">{userProfile.completedBookings}</div>
                      <div className="stat-label">Completed Bookings</div>
                    </div>
                    {userProfile.userType === 'owner' && (
                      <div className="stat">
                        <div className="stat-value">{userProfile.propertyCount}</div>
                        <div className="stat-label">Properties</div>
                      </div>
                    )}
                    <div className="stat">
                      <div className="stat-value">{userProfile.totalReviews}</div>
                      <div className="stat-label">Reviews</div>
                    </div>
                  </div>
                </div>

                <div className="about-card">
                  <h3>About</h3>
                  <p>
                    {userProfile.bio || 'This user has not added a bio yet.'}
                  </p>
                  <div className="join-date">
                    Member since {new Date(userProfile.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="reviews-section">
              {reviews.length === 0 ? (
                <div className="no-reviews">
                  <p>No reviews yet</p>
                </div>
              ) : (
                <div className="reviews-list">
                  {reviews.map((review) => (
                    <div key={review._id} className="review-item">
                      <div className="review-header">
                        <div className="review-rating">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              fill={i < Math.round(review.rating.overall) ? '#fbbf24' : 'none'}
                              color={i < Math.round(review.rating.overall) ? '#fbbf24' : '#e5e7eb'}
                            />
                          ))}
                        </div>
                        <span className="review-date">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4>{review.title}</h4>
                      <p>{review.comment}</p>
                      <a href={`/property/${review.property._id}`} className="property-link">
                        Review of {review.property.title}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'properties' && userProfile.userType === 'owner' && (
            <div className="properties-section">
              <p>Properties will be displayed here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;