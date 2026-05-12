import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, DollarSign, Clock, X, CheckCircle, AlertCircle } from 'lucide-react';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, formatDate, getStatusColor } from '../../utils/helpers';
import './MyBookings.css';

const MyBookings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { bookings, getRenterBookings, getOwnerBookings, cancelBooking, loading } = useBooking();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState('');

  useEffect(() => {
    if (user?.userType === 'owner') {
      getOwnerBookings({ status: '' });
    } else {
      getRenterBookings({ status: '' });
    }
  }, [user]);

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    
    try {
      await cancelBooking(selectedBooking._id, cancellationReason);
      setSelectedBooking(null);
      setCancellationReason('');
      if (user?.userType === 'owner') {
        getOwnerBookings();
      } else {
        getRenterBookings();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getFilteredBookings = () => {
    const now = new Date();
    
    switch (activeTab) {
      case 'upcoming':
        return bookings.filter(b => new Date(b.checkInDate) > now && b.status !== 'cancelled');
      case 'ongoing':
        return bookings.filter(b => 
          new Date(b.checkInDate) <= now && new Date(b.checkOutDate) > now
        );
      case 'completed':
        return bookings.filter(b => b.status === 'completed');
      case 'cancelled':
        return bookings.filter(b => b.status === 'cancelled');
      default:
        return bookings;
    }
  };

  const filteredBookings = getFilteredBookings();

  return (
    <div className="my-bookings-page">
      <div className="bookings-header">
        <h1>{user?.userType === 'owner' ? 'Booking Requests' : 'My Bookings'}</h1>
        <p>{user?.userType === 'owner' ? 'Manage your property bookings' : 'Track your bookings and reservations'}</p>
      </div>

      <div className="bookings-container">
        <div className="bookings-tabs">
          <button
            className={`tab ${activeTab === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            Upcoming
          </button>
          <button
            className={`tab ${activeTab === 'ongoing' ? 'active' : ''}`}
            onClick={() => setActiveTab('ongoing')}
          >
            Ongoing
          </button>
          <button
            className={`tab ${activeTab === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed
          </button>
          <button
            className={`tab ${activeTab === 'cancelled' ? 'active' : ''}`}
            onClick={() => setActiveTab('cancelled')}
          >
            Cancelled
          </button>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="empty-state">
            <Calendar size={48} />
            <p>No {activeTab} bookings</p>
            {activeTab === 'upcoming' && (
              <button 
                className="btn-primary"
                onClick={() => navigate('/explore')}
              >
                Browse Properties
              </button>
            )}
          </div>
        ) : (
          <div className="bookings-list">
            {filteredBookings.map((booking) => (
              <div key={booking._id} className="booking-card">
                <div className="booking-image">
                  <img
                    src={booking.property?.images[0]?.url}
                    alt={booking.property?.title}
                  />
                  <span className={`status-badge ${booking.status}`}>
                    {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                  </span>
                </div>

                <div className="booking-content">
                  <div className="booking-header">
                    <div>
                      <h3>{booking.property?.title}</h3>
                      <div className="location">
                        <MapPin size={14} />
                        {booking.property?.location.city}, {booking.property?.location.state}
                      </div>
                    </div>
                    <div className="booking-dates">
                      <div className="date-item">
                        <Calendar size={16} />
                        <div>
                          <span className="date-label">Check-in</span>
                          <span className="date-value">{formatDate(booking.checkInDate)}</span>
                        </div>
                      </div>
                      <div className="date-item">
                        <Calendar size={16} />
                        <div>
                          <span className="date-label">Check-out</span>
                          <span className="date-value">{formatDate(booking.checkOutDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="booking-details">
                    <div className="detail-item">
                      <Users size={14} />
                      <span>{booking.numberOfGuests} guest{booking.numberOfGuests !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="detail-item">
                      <Clock size={14} />
                      <span>{booking.numberOfNights} night{booking.numberOfNights !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="detail-item">
                      <DollarSign size={14} />
                      <span>{formatPrice(booking.totalPrice)}</span>
                    </div>
                  </div>

                  {user?.userType === 'owner' && booking.status === 'pending' && (
                    <div className="booking-actions">
                      <button className="btn-confirm">Confirm Booking</button>
                      <button className="btn-decline">Decline</button>
                    </div>
                  )}

                  {user?.userType === 'renter' && booking.status !== 'cancelled' && booking.status !== 'completed' && (
                    <div className="booking-actions">
                      <button
                        className="btn-cancel"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}

                  {booking.status === 'completed' && !booking.isReviewed && (
                    <button
                      className="btn-review"
                      onClick={() => navigate(`/review/${booking._id}`)}
                    >
                      Leave a Review
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {selectedBooking && (
        <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cancel Booking</h2>
              <button className="close-btn" onClick={() => setSelectedBooking(null)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="warning-box">
                <AlertCircle size={20} />
                <div>
                  <h4>Cancellation Policy</h4>
                  <p>Based on the {selectedBooking.property?.cancellationPolicy} policy, you may receive a refund.</p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reason">Cancellation Reason (Optional)</label>
                <textarea
                  id="reason"
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="Tell us why you're cancelling..."
                  rows="4"
                ></textarea>
              </div>

              <div className="modal-footer">
                <button
                  className="btn-secondary"
                  onClick={() => setSelectedBooking(null)}
                >
                  Keep Booking
                </button>
                <button
                  className="btn-danger"
                  onClick={handleCancelBooking}
                >
                  Confirm Cancellation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;