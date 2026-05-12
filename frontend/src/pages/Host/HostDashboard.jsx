import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Home, DollarSign, Users, Star, TrendingUp, Calendar, AlertCircle } from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { useUser } from '../../context/UserContext';
import './HostDashboard.css';

const HostDashboard = () => {
  const { getOwnerProperties, properties } = useProperty();
  const { getOwnerBookings, bookings } = useBooking();
  const { user } = useAuth();
  const { getUserStats, userStats } = useUser();
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (user?.userType === 'owner' || user?.userType === 'admin') {
      getOwnerProperties();
      getOwnerBookings();
      getUserStats();
    }
  }, [user]);

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const activeBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalRevenue = bookings
    .filter((b) => b.status === 'completed')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="host-dashboard-page">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Host Dashboard</h1>
          <p>Manage your properties and bookings</p>
        </div>
        <Link to="/create-property" className="btn-primary">
          <Plus size={18} />
          Create Listing
        </Link>
      </div>

      <div className="dashboard-container">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon properties">
              <Home size={24} />
            </div>
            <div className="stat-content">
              <h3>Total Properties</h3>
              <p className="stat-value">{properties.length}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon bookings">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>Active Bookings</h3>
              <p className="stat-value">{activeBookings.length}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon revenue">
              <DollarSign size={24} />
            </div>
            <div className="stat-content">
              <h3>Total Revenue</h3>
              <p className="stat-value">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon rating">
              <Star size={24} />
            </div>
            <div className="stat-content">
              <h3>Average Rating</h3>
              <p className="stat-value">{userStats?.rating || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {pendingBookings.length > 0 && (
          <div className="alert-box">
            <AlertCircle size={20} />
            <div>
              <h4>Pending Bookings</h4>
              <p>You have {pendingBookings.length} booking request{pendingBookings.length !== 1 ? 's' : ''} waiting for confirmation</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === 'properties' ? 'active' : ''}`}
            onClick={() => setActiveTab('properties')}
          >
            Properties
          </button>
          <button
            className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
          <button
            className={`tab ${activeTab === 'earnings' ? 'active' : ''}`}
            onClick={() => setActiveTab('earnings')}
          >
            Earnings
          </button>
        </div>

        <div className="dashboard-content">
          {activeTab === 'overview' && (
            <div className="overview-section">
              <h2>Dashboard Overview</h2>
              <div className="overview-grid">
                <div className="overview-card">
                  <h4>Recent Bookings</h4>
                  {bookings.length === 0 ? (
                    <p className="empty-message">No bookings yet</p>
                  ) : (
                    <div className="recent-list">
                      {bookings.slice(0, 5).map((booking) => (
                        <div key={booking._id} className="recent-item">
                          <div>
                            <p className="item-title">{booking.property?.title}</p>
                            <p className="item-date">
                              {new Date(booking.checkInDate).toLocaleDateString()}
                            </p>
                          </div>
                          <span className={`status ${booking.status}`}>
                            {booking.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="overview-card">
                  <h4>Property Performance</h4>
                  {properties.length === 0 ? (
                    <p className="empty-message">Create a property to get started</p>
                  ) : (
                    <div className="performance-list">
                      {properties.slice(0, 5).map((property) => (
                        <div key={property._id} className="performance-item">
                          <div>
                            <p className="item-title">{property.title}</p>
                            <p className="item-stat">
                              {property.views} views • {property.totalReviews} reviews
                            </p>
                          </div>
                          <span className="rating">
                            ⭐ {property.averageRating || 'N/A'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'properties' && (
            <div className="properties-section">
              <h2>My Properties</h2>
              {properties.length === 0 ? (
                <div className="empty-section">
                  <Home size={48} />
                  <p>No properties yet</p>
                  <Link to="/create-property" className="btn-primary">
                    Create Your First Property
                  </Link>
                </div>
              ) : (
                <div className="properties-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Property</th>
                        <th>Status</th>
                        <th>Reviews</th>
                        <th>Bookings</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {properties.map((property) => (
                        <tr key={property._id}>
                          <td>{property.title}</td>
                          <td>
                            <span className={`badge ${property.status}`}>
                              {property.status}
                            </span>
                          </td>
                          <td>{property.totalReviews}</td>
                          <td>{property.bookings?.length || 0}</td>
                          <td>
                            <Link to={`/property/${property._id}`} className="action-link">
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="bookings-section">
              <h2>Booking Requests</h2>
              {pendingBookings.length === 0 ? (
                <div className="empty-section">
                  <Calendar size={48} />
                  <p>No pending bookings</p>
                </div>
              ) : (
                <div className="pending-list">
                  {pendingBookings.map((booking) => (
                    <div key={booking._id} className="pending-card">
                      <div className="pending-info">
                        <h4>{booking.property?.title}</h4>
                        <p>
                          {new Date(booking.checkInDate).toLocaleDateString()} -{' '}
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </p>
                        <p className="guest-info">
                          Guest: {booking.renter?.fullName}
                        </p>
                      </div>
                      <div className="pending-actions">
                        <button className="btn-confirm">Confirm</button>
                        <button className="btn-decline">Decline</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'earnings' && (
            <div className="earnings-section">
              <h2>Earnings & Revenue</h2>
              <div className="earnings-summary">
                <div className="earning-card">
                  <h4>Total Earnings</h4>
                  <p className="earning-value">${totalRevenue.toFixed(2)}</p>
                </div>
                <div className="earning-card">
                  <h4>Pending Payouts</h4>
                  <p className="earning-value">$0.00</p>
                </div>
                <div className="earning-card">
                  <h4>Monthly Average</h4>
                  <p className="earning-value">$0.00</p>
                </div>
              </div>

              <div className="earnings-table">
                <h4>Recent Transactions</h4>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Property</th>
                      <th>Booking</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings
                      .filter((b) => b.status === 'completed')
                      .map((booking) => (
                        <tr key={booking._id}>
                          <td>{new Date(booking.createdAt).toLocaleDateString()}</td>
                          <td>{booking.property?.title}</td>
                          <td>{booking.bookingId}</td>
                          <td>${booking.totalPrice.toFixed(2)}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HostDashboard;