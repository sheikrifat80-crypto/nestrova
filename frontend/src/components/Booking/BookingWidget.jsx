import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useProperty } from '../../context/PropertyContext';
import { calculateNights, calculateTotalPrice, formatPrice } from '../../utils/helpers';
import './BookingWidget.css';

const BookingWidget = ({ property }) => {
  const { user, token } = useAuth();
  const { createBooking, loading } = useBooking();
  const { checkAvailability } = useProperty();
  const navigate = useNavigate();

  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('hybrid');
  const [isAvailable, setIsAvailable] = useState(true);
  const [error, setError] = useState('');
  const [loading2, setLoading2] = useState(false);

  const handleDateChange = async (e, type) => {
    const date = e.target.value;
    if (type === 'checkIn') {
      setCheckInDate(date);
    } else {
      setCheckOutDate(date);
    }

    if (checkInDate && checkOutDate) {
      try {
        setLoading2(true);
        const availability = await checkAvailability(
          property._id,
          type === 'checkIn' ? date : checkInDate,
          type === 'checkOut' ? date : checkOutDate
        );
        setIsAvailable(availability.available);
        setError('');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading2(true);
      }
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!checkInDate || !checkOutDate) {
      setError('Please select check-in and check-out dates');
      return;
    }

    if (!isAvailable) {
      setError('Property is not available for selected dates');
      return;
    }

    if (numberOfGuests > property.maxGuests) {
      setError(`Maximum guests allowed: ${property.maxGuests}`);
      return;
    }

    try {
      await createBooking({
        propertyId: property._id,
        checkInDate,
        checkOutDate,
        numberOfGuests,
        paymentMethod
      });
      navigate('/my-bookings');
    } catch (err) {
      setError(err.message);
    }
  };

  const nights = checkInDate && checkOutDate ? calculateNights(checkInDate, checkOutDate) : 0;
  const pricing = nights > 0 ? calculateTotalPrice(property.pricePerDay, nights) : null;

  return (
    <div className="booking-widget">
      <div className="widget-header">
        <div className="price-display">
          <span className="price-value">{formatPrice(property.pricePerDay)}</span>
          <span className="price-label">/night</span>
        </div>
        {property.instantBooking && (
          <div className="instant-badge">
            <CheckCircle size={16} />
            Instant Book
          </div>
        )}
      </div>

      <form onSubmit={handleBooking} className="booking-form">
        <div className="form-group">
          <label htmlFor="checkIn">Check-in</label>
          <input
            type="date"
            id="checkIn"
            value={checkInDate}
            onChange={(e) => handleDateChange(e, 'checkIn')}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="checkOut">Check-out</label>
          <input
            type="date"
            id="checkOut"
            value={checkOutDate}
            onChange={(e) => handleDateChange(e, 'checkOut')}
            min={checkInDate || new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="guests">Guests</label>
          <select
            id="guests"
            value={numberOfGuests}
            onChange={(e) => setNumberOfGuests(parseInt(e.target.value))}
            required
          >
            {Array.from({ length: property.maxGuests }, (_, i) => i + 1).map(
              (num) => (
                <option key={num} value={num}>
                  {num} guest{num !== 1 ? 's' : ''}
                </option>
              )
            )}
          </select>
        </div>

        {pricing && (
          <div className="pricing-breakdown">
            <div className="breakdown-item">
              <span>{formatPrice(property.pricePerDay)} × {nights} night{nights !== 1 ? 's' : ''}</span>
              <span>{formatPrice(pricing.basePrice)}</span>
            </div>
            <div className="breakdown-item">
              <span>Cleaning fee</span>
              <span>{formatPrice(pricing.cleaningFee)}</span>
            </div>
            <div className="breakdown-item">
              <span>Service fee</span>
              <span>{formatPrice(pricing.serviceFee)}</span>
            </div>
            <div className="breakdown-total">
              <span>Total</span>
              <span>{formatPrice(pricing.totalPrice)}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="error-alert">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        {!isAvailable && checkInDate && checkOutDate && (
          <div className="unavailable-alert">
            <AlertCircle size={16} />
            Property not available for selected dates
          </div>
        )}

        <button
          type="submit"
          className="btn-book"
          disabled={loading || !isAvailable || !checkInDate || !checkOutDate}
        >
          {loading ? 'Booking...' : 'Book Now'}
        </button>

        {!token && (
          <p className="login-prompt">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="link-button"
            >
              Log in
            </button>
            {' '}to book this property
          </p>
        )}
      </form>
    </div>
  );
};

export default BookingWidget;