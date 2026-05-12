import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { apiClient, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const createBooking = useCallback(async (bookingData) => {
    try {
      setLoading(true);
      const response = await apiClient.post('/bookings', bookingData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create booking';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getBookingById = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setCurrentBooking(response.data.booking);
      setError(null);

      return response.data.booking;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch booking';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getRenterBookings = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/bookings/user/renter', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status || ''
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      setBookings(response.data.bookings);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch bookings';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getOwnerBookings = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/bookings/user/owner', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status || ''
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      setBookings(response.data.bookings);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch bookings';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const cancelBooking = useCallback(async (id, cancellationReason = '') => {
    try {
      setLoading(true);
      const response = await apiClient.patch(
        `/bookings/${id}/cancel`,
        { cancellationReason },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (currentBooking && currentBooking._id === id) {
        setCurrentBooking(null);
      }

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to cancel booking';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentBooking]);

  const confirmBooking = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await apiClient.patch(
        `/bookings/${id}/confirm`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (currentBooking && currentBooking._id === id) {
        setCurrentBooking(response.data.booking);
      }

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to confirm booking';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentBooking]);

  const value = {
    bookings,
    currentBooking,
    loading,
    error,
    pagination,
    createBooking,
    getBookingById,
    getRenterBookings,
    getOwnerBookings,
    cancelBooking,
    confirmBooking
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};