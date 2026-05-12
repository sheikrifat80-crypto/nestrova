import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Zap, Heart, Star, TrendingUp, Shield, Award } from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';
import PropertyCard from '../../components/Property/PropertyCard';
import './Home.css';

const Home = () => {
  const { properties, getProperties } = useProperty();
  const [searchLocation, setSearchLocation] = useState('');
  const [searchDate, setSearchDate] = useState('');

  useEffect(() => {
    getProperties({ page: 1, limit: 6 });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    // Implement search logic
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-background"></div>
        <div className="hero-content">
          <h1>Find Your Perfect Rental Property</h1>
          <p>Discover premium residential and commercial properties with verified hosts</p>

          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input">
              <MapPin size={18} />
              <input
                type="text"
                placeholder="Where are you looking?"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
              />
            </div>

            <div className="search-input">
              <Calendar size={18} />
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-search">
              <Search size={18} />
              Search
            </button>
          </form>
        </div>

        <div className="hero-stats">
          <div className="stat">
            <span className="stat-number">10,000+</span>
            <span className="stat-label">Properties</span>
          </div>
          <div className="stat">
            <span className="stat-number">50,000+</span>
            <span className="stat-label">Happy Renters</span>
          </div>
          <div className="stat">
            <span className="stat-number">4.8★</span>
            <span className="stat-label">Average Rating</span>
          </div>
        </div>
      </section>

      {/* Featured Properties Section */}
      <section className="featured-section">
        <div className="section-header">
          <h2>Featured Properties</h2>
          <Link to="/explore" className="view-all">
            View All →
          </Link>
        </div>

        {properties.length > 0 ? (
          <div className="properties-grid">
            {properties.slice(0, 6).map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading properties...</p>
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="how-it-works">
        <div className="section-header">
          <h2>How RentalHub Works</h2>
        </div>

        <div className="steps-grid">
          <div className="step">
            <div className="step-number">1</div>
            <div className="step-icon">🔍</div>
            <h3>Search & Explore</h3>
            <p>Browse through thousands of verified properties and find your ideal match</p>
          </div>

          <div className="step">
            <div className="step-number">2</div>
            <div className="step-icon">💳</div>
            <h3>Book with Tokens</h3>
            <p>Purchase tokens and book your property instantly with secure payment</p>
          </div>

          <div className="step">
            <div className="step-number">3</div>
            <div className="step-icon">✅</div>
            <h3>Confirm Booking</h3>
            <p>Get instant confirmation and all the details you need for your stay</p>
          </div>

          <div className="step">
            <div className="step-number">4</div>
            <div className="step-icon">⭐</div>
            <h3>Leave a Review</h3>
            <p>Share your experience and help other renters make informed decisions</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2>Why Choose RentalHub?</h2>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <Shield size={32} />
            </div>
            <h3>Secure & Verified</h3>
            <p>All properties and hosts are thoroughly verified for your peace of mind</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Zap size={32} />
            </div>
            <h3>Token-Based Payments</h3>
            <p>Innovative token system for flexible and transparent pricing</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Award size={32} />
            </div>
            <h3>Premium Quality</h3>
            <p>Only the finest properties and premium services available</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Heart size={32} />
            </div>
            <h3>Save & Organize</h3>
            <p>Easily save your favorite properties and manage your bookings</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <TrendingUp size={32} />
            </div>
            <h3>Transparent Pricing</h3>
            <p>See all fees upfront with no hidden charges</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <Star size={32} />
            </div>
            <h3>Trusted Reviews</h3>
            <p>Read authentic reviews from verified renters</p>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Find Your Next Home?</h2>
          <p>Join thousands of satisfied renters on RentalHub</p>
          <Link to="/explore" className="btn-primary">
            Start Exploring Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;