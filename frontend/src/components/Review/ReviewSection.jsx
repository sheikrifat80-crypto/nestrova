import React, { useState } from 'react';
import { Star, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useReview } from '../../context/ReviewContext';
import { formatDate, getStarArray } from '../../utils/helpers';
import './ReviewSection.css';

const ReviewSection = ({ propertyId, reviews = [] }) => {
  const { user } = useAuth();
  const { respondToReview, markReviewHelpful } = useReview();
  const [response, setResponse] = useState({});
  const [respondingTo, setRespondingTo] = useState(null);

  const handleRespond = async (reviewId) => {
    if (!response[reviewId]?.trim()) return;

    try {
      await respondToReview(reviewId, response[reviewId]);
      setResponse((prev) => ({
        ...prev,
        [reviewId]: ''
      }));
      setRespondingTo(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleHelpful = async (reviewId, helpful) => {
    try {
      await markReviewHelpful(reviewId, helpful);
    } catch (error) {
      console.error(error);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating.overall, 0) / reviews.length).toFixed(1)
    : 0;

  const ratingDistribution = {
    5: reviews.filter((r) => r.rating.overall === 5).length,
    4: reviews.filter((r) => r.rating.overall === 4).length,
    3: reviews.filter((r) => r.rating.overall === 3).length,
    2: reviews.filter((r) => r.rating.overall === 2).length,
    1: reviews.filter((r) => r.rating.overall === 1).length
  };

  return (
    <div className="review-section">
      <h2>Reviews ({reviews.length})</h2>

      {reviews.length > 0 && (
        <div className="review-summary">
          <div className="summary-stats">
            <div className="average-rating">
              <div className="rating-number">{averageRating}</div>
              <div className="rating-stars">
                {getStarArray(averageRating).map((star, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill={star !== 'empty' ? '#fbbf24' : 'none'}
                    color={star !== 'empty' ? '#fbbf24' : '#e5e7eb'}
                  />
                ))}
              </div>
              <span className="review-count">{reviews.length} reviews</span>
            </div>

            <div className="rating-breakdown">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="breakdown-row">
                  <span>{rating} star</span>
                  <div className="bar">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(ratingDistribution[rating] / reviews.length) * 100}%`
                      }}
                    ></div>
                  </div>
                  <span>{ratingDistribution[rating]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p className="no-reviews">No reviews yet. Be the first to review!</p>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="review-item">
              <div className="review-header">
                <div className="reviewer-info">
                  <img
                    src={review.reviewer?.profileImage}
                    alt={review.reviewer?.fullName}
                    className="reviewer-avatar"
                  />
                  <div>
                    <h4>{review.reviewer?.fullName}</h4>
                    <p className="review-date">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <div className="review-rating">
                  {getStarArray(review.rating.overall).map((star, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={star !== 'empty' ? '#fbbf24' : 'none'}
                      color={star !== 'empty' ? '#fbbf24' : '#e5e7eb'}
                    />
                  ))}
                </div>
              </div>

              <div className="review-content">
                <h5>{review.title}</h5>
                <p>{review.comment}</p>

                {review.response && (
                  <div className="owner-response">
                    <div className="response-header">
                      <strong>Host Response</strong>
                      <span className="response-date">
                        {formatDate(review.response.respondedAt)}
                      </span>
                    </div>
                    <p>{review.response.content}</p>
                  </div>
                )}
              </div>

              <div className="review-footer">
                <div className="helpful-buttons">
                  <button
                    onClick={() => handleHelpful(review._id, true)}
                    className="helpful-btn"
                  >
                    <ThumbsUp size={14} />
                    Helpful ({review.helpful})
                  </button>
                  <button
                    onClick={() => handleHelpful(review._id, false)}
                    className="helpful-btn"
                  >
                    <ThumbsDown size={14} />
                    ({review.unhelpful})
                  </button>
                </div>

                {user?.userType === 'owner' && !review.response && (
                  <button
                    className="respond-btn"
                    onClick={() => setRespondingTo(review._id)}
                  >
                    Respond
                  </button>
                )}
              </div>

              {respondingTo === review._id && (
                <div className="respond-form">
                  <textarea
                    placeholder="Write your response..."
                    value={response[review._id] || ''}
                    onChange={(e) =>
                      setResponse((prev) => ({
                        ...prev,
                        [review._id]: e.target.value
                      }))
                    }
                  />
                  <div className="form-actions">
                    <button
                      onClick={() => handleRespond(review._id)}
                      className="btn-submit"
                    >
                      Send Response
                    </button>
                    <button
                      onClick={() => setRespondingTo(null)}
                      className="btn-cancel"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewSection;