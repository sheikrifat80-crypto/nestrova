import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ReviewContext = createContext();

export const ReviewProvider = ({ children }) => {
  const { apiClient, token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [currentReview, setCurrentReview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const createReview = useCallback(async (reviewData) => {
    try {
      setLoading(true);
      const response = await apiClient.post('/reviews', reviewData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setError(null);
      return response.data.review;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create review';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getPropertyReviews = useCallback(async (propertyId, params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/reviews/property/${propertyId}`, {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          sortBy: params.sortBy || 'recent'
        }
      });

      setReviews(response.data.reviews);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch reviews';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const getUserReviews = useCallback(async (userId, params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/reviews/user/${userId}`, {
        params: {
          page: params.page || 1,
          limit: params.limit || 10
        }
      });

      setReviews(response.data.reviews);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch reviews';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const respondToReview = useCallback(async (reviewId, response) => {
    try {
      setLoading(true);
      const res = await apiClient.patch(
        `/reviews/${reviewId}/respond`,
        { response },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setCurrentReview(res.data.review);
      setError(null);

      return res.data.review;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to respond to review';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const markReviewHelpful = useCallback(async (reviewId, helpful) => {
    try {
      const response = await apiClient.patch(
        `/reviews/${reviewId}/helpful`,
        { helpful }
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to mark review';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [apiClient]);

  const deleteReview = useCallback(async (reviewId) => {
    try {
      setLoading(true);
      const response = await apiClient.delete(`/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setReviews((prev) => prev.filter((r) => r._id !== reviewId));
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete review';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const value = {
    reviews,
    currentReview,
    loading,
    error,
    pagination,
    createReview,
    getPropertyReviews,
    getUserReviews,
    respondToReview,
    markReviewHelpful,
    deleteReview
  };

  return (
    <ReviewContext.Provider value={value}>
      {children}
    </ReviewContext.Provider>
  );
};

export const useReview = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReview must be used within ReviewProvider');
  }
  return context;
};