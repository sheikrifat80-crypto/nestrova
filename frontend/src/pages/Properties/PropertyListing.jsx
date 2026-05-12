import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Users, DollarSign, Star, Heart } from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';
import { useUser } from '../../context/UserContext';
import { useAuth } from '../../context/AuthContext';
import { formatPrice, getCategoryColor } from '../../utils/helpers';
import { PROPERTY_CATEGORIES, SORT_OPTIONS } from '../../utils/constants';
import PropertyCard from '../../components/Property/PropertyCard';
import './PropertyListing.css';

const PropertyListing = () => {
  const { properties, loading, pagination, getProperties } = useProperty();
  const { saveProperty, removeSavedProperty, savedProperties } = useUser();
  const { user } = useAuth();

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    city: '',
    minPrice: '',
    maxPrice: '',
    minRating: ''
  });
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    getProperties({
      ...filters,
      page: currentPage,
      limit: 12
    });
  }, [filters, currentPage]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value
    }));
    setCurrentPage(1);
  };

  const handleSaveProperty = async (propertyId) => {
    if (!user) {
      alert('Please login to save properties');
      return;
    }
    try {
      await saveProperty(propertyId);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemoveSaved = async (propertyId) => {
    try {
      await removeSavedProperty(propertyId);
    } catch (error) {
      console.error(error);
    }
  };

  const isSaved = (propertyId) => {
    return savedProperties?.some((p) => p._id === propertyId);
  };

  return (
    <div className="property-listing-page">
      <div className="listing-header">
        <div className="header-content">
          <h1>Find Your Perfect Property</h1>
          <p>Browse from our premium collection of verified properties</p>
        </div>
      </div>

      <div className="listing-container">
        <aside className={`filters-sidebar ${showFilters ? 'show' : ''}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            <button
              className="close-filters"
              onClick={() => setShowFilters(false)}
            >
              ✕
            </button>
          </div>

          <div className="filter-section">
            <label>Search</label>
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                name="search"
                placeholder="Search properties..."
                value={filters.search}
                onChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="filter-section">
            <label>Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              {PROPERTY_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-section">
            <label>City</label>
            <input
              type="text"
              name="city"
              placeholder="Enter city"
              value={filters.city}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-section">
            <label>Price Range</label>
            <div className="price-inputs">
              <input
                type="number"
                name="minPrice"
                placeholder="Min"
                value={filters.minPrice}
                onChange={handleFilterChange}
              />
              <span>-</span>
              <input
                type="number"
                name="maxPrice"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={handleFilterChange}
              />
            </div>
          </div>

          <div className="filter-section">
            <label>Minimum Rating</label>
            <select
              name="minRating"
              value={filters.minRating}
              onChange={handleFilterChange}
            >
              <option value="">All Ratings</option>
              <option value="4.5">4.5+ stars</option>
              <option value="4">4+ stars</option>
              <option value="3.5">3.5+ stars</option>
              <option value="3">3+ stars</option>
            </select>
          </div>

          <button
            className="clear-filters"
            onClick={() => {
              setFilters({
                search: '',
                category: '',
                city: '',
                minPrice: '',
                maxPrice: '',
                minRating: ''
              });
              setCurrentPage(1);
            }}
          >
            Clear Filters
          </button>
        </aside>

        <div className="listing-main">
          <div className="listing-toolbar">
            <div className="results-info">
              <p>
                Showing {(currentPage - 1) * 12 + 1} -{' '}
                {Math.min(currentPage * 12, pagination.total)} of{' '}
                {pagination.total} properties
              </p>
            </div>

            <div className="toolbar-actions">
              <button
                className="filter-toggle"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter size={18} />
                Filters
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading properties...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="empty-state">
              <p>No properties found matching your criteria</p>
              <button
                onClick={() => {
                  setFilters({
                    search: '',
                    category: '',
                    city: '',
                    minPrice: '',
                    maxPrice: '',
                    minRating: ''
                  });
                  setCurrentPage(1);
                }}
                className="btn-primary"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="properties-grid">
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    onSave={() => handleSaveProperty(property._id)}
                    onRemoveSave={() => handleRemoveSaved(property._id)}
                    isSaved={isSaved(property._id)}
                  />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    Previous
                  </button>

                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`pagination-btn ${
                          currentPage === page ? 'active' : ''
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(prev + 1, pagination.pages)
                      )
                    }
                    disabled={currentPage === pagination.pages}
                    className="pagination-btn"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyListing;