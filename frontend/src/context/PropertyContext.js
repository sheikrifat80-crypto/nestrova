import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

const PropertyContext = createContext();

export const PropertyProvider = ({ children }) => {
  const { apiClient, token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [currentProperty, setCurrentProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const getProperties = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/properties', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          category: params.category || '',
          city: params.city || '',
          minPrice: params.minPrice || '',
          maxPrice: params.maxPrice || '',
          minRating: params.minRating || '',
          search: params.search || ''
        }
      });

      setProperties(response.data.properties);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch properties';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const getPropertyById = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/properties/${id}`);

      setCurrentProperty(response.data.property);
      setError(null);

      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  const createProperty = useCallback(async (propertyData) => {
    try {
      setLoading(true);
      const response = await apiClient.post('/properties', propertyData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setError(null);
      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const updateProperty = useCallback(async (id, updateData) => {
    try {
      setLoading(true);
      const response = await apiClient.put(`/properties/${id}`, updateData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (currentProperty && currentProperty._id === id) {
        setCurrentProperty(response.data.property);
      }

      setError(null);
      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentProperty]);

  const deleteProperty = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await apiClient.delete(`/properties/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (currentProperty && currentProperty._id === id) {
        setCurrentProperty(null);
      }

      setProperties((prev) => prev.filter((p) => p._id !== id));
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete property';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentProperty]);

  const getOwnerProperties = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const response = await apiClient.get('/properties/my-properties/all', {
        params: {
          page: params.page || 1,
          limit: params.limit || 10,
          status: params.status || ''
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      setProperties(response.data.properties);
      setPagination(response.data.pagination);
      setError(null);

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch properties';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token]);

  const addPropertyImage = useCallback(async (id, imageUrl, publicId = null) => {
    try {
      setLoading(true);
      const response = await apiClient.post(
        `/properties/${id}/images`,
        {
          imageUrl,
          publicId
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (currentProperty && currentProperty._id === id) {
        setCurrentProperty(response.data.property);
      }

      setError(null);
      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to add image';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentProperty]);

  const removePropertyImage = useCallback(async (id, imageIndex) => {
    try {
      setLoading(true);
      const response = await apiClient.delete(`/properties/${id}/images/${imageIndex}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (currentProperty && currentProperty._id === id) {
        setCurrentProperty(response.data.property);
      }

      setError(null);
      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to remove image';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentProperty]);

  const checkAvailability = useCallback(async (id, checkInDate, checkOutDate) => {
    try {
      const response = await apiClient.get(`/properties/${id}/availability`, {
        params: {
          checkInDate,
          checkOutDate
        }
      });

      return response.data;
    } catch (err) {
      throw new Error(err.response?.data?.message || 'Failed to check availability');
    }
  }, [apiClient]);

  const togglePropertyStatus = useCallback(async (id, status) => {
    try {
      setLoading(true);
      const response = await apiClient.patch(
        `/properties/${id}/status`,
        { status },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (currentProperty && currentProperty._id === id) {
        setCurrentProperty(response.data.property);
      }

      setError(null);
      return response.data.property;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update property status';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [apiClient, token, currentProperty]);

  const value = {
    properties,
    currentProperty,
    loading,
    error,
    pagination,
    getProperties,
    getPropertyById,
    createProperty,
    updateProperty,
    deleteProperty,
    getOwnerProperties,
    addPropertyImage,
    removePropertyImage,
    checkAvailability,
    togglePropertyStatus
  };

  return (
    <PropertyContext.Provider value={value}>
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperty = () => {
  const context = useContext(PropertyContext);
  if (!context) {
    throw new Error('useProperty must be used within PropertyProvider');
  }
  return context;
};