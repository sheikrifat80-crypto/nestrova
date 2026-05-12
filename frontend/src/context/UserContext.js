import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const { apiClient, token } = useAuth();
  const [userProfile, setUserProfile] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [savedProperties, setSavedProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const getUserProfile = useCallback(async (userId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/users/profile/${userId}`);

      setUserProfile(response.data.user);
      setError(null);

      return response.data.user;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user profile';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const searchUsers = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/search/all', {
        params: {
          search: params.search || '',
          userType: params.userType || '',
          minRating: params.minRating || '',
          page: params.page || 1,
          limit: params.limit || 10
        }
      });

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to search users';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const saveProperty = useCallback(async (propertyId) => {
    try {
      setLoading(true);
      const response = await apiClient.post(
        '/users/save-property',
        { propertyId },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const removeSavedProperty = useCallback(async (propertyId) => {
    try {
      setLoading(true);
      const response = await apiClient.delete(`/users/saved/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSavedProperties((prev) =>
        prev.filter((p) => p._id !== propertyId)
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to remove saved property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getSavedProperties = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/saved/properties/all', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      setSavedProperties(response.data.properties);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch saved properties';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const getUserStats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/users/stats/all', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUserStats(response.data.stats);
      setError(null);

      return response.data.stats;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user stats';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const becomeHost = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiClient.post(
        '/users/become-host',
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setError(null);
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to become host';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const value = {
    userProfile,
    userStats,
    savedProperties,
    loading,
    error,
    pagination,
    getUserProfile,
    searchUsers,
    saveProperty,
    removeSavedProperty,
    getSavedProperties,
    getUserStats,
    becomeHost
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};