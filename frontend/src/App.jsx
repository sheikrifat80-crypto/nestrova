import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PropertyProvider } from './context/PropertyContext';
import { BookingProvider } from './context/BookingContext';
import { UserProvider } from './context/UserContext';
import { TransactionProvider } from './context/TransactionContext';
import { ReviewProvider } from './context/ReviewContext';

import Navbar from './components/Layout/Navbar';
import Footer from './components/Layout/Footer';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Property Pages
import Home from './pages/Home/Home';
import PropertyListing from './pages/Properties/PropertyListing';
import PropertyDetail from './pages/Properties/PropertyDetail';
import CreateProperty from './pages/Properties/CreateProperty';

// Booking Pages
import MyBookings from './pages/Bookings/MyBookings';

// User Pages
import UserProfile from './pages/User/UserProfile';
import AccountSettings from './pages/User/AccountSettings';

// Host Pages
import HostDashboard from './pages/Host/HostDashboard';

// Transaction Pages
import TokenStore from './pages/Transactions/TokenStore';
import Wallet from './pages/Transactions/Wallet';

import './App.css';

const ProtectedRoute = ({ children, isAuthenticated, requiredRole = null, userRole = null }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/" />;
  }
  return children;
};

function App() {
  const getAuthState = () => {
    const token = localStorage.getItem('token');
    return !!token;
  };

  return (
    <Router>
      <AuthProvider>
        <PropertyProvider>
          <BookingProvider>
            <UserProvider>
              <TransactionProvider>
                <ReviewProvider>
                  <div className="app">
                    <Navbar />
                    <main className="app-main">
                      <Routes>
                        {/* Public Routes */}
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/explore" element={<PropertyListing />} />
                        <Route path="/property/:id" element={<PropertyDetail />} />
                        <Route path="/profile/:userId" element={<UserProfile />} />

                        {/* Protected Routes - Renter */}
                        <Route
                          path="/my-bookings"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <MyBookings />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/tokens"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <TokenStore />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/wallet"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <Wallet />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/account-settings"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <AccountSettings />
                            </ProtectedRoute>
                          }
                        />

                        {/* Protected Routes - Host/Owner */}
                        <Route
                          path="/host-dashboard"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <HostDashboard />
                            </ProtectedRoute>
                          }
                        />
                        <Route
                          path="/create-property"
                          element={
                            <ProtectedRoute isAuthenticated={getAuthState()}>
                              <CreateProperty />
                            </ProtectedRoute>
                          }
                        />

                        {/* Catch all */}
                        <Route path="*" element={<Navigate to="/" />} />
                      </Routes>
                    </main>
                    <Footer />
                  </div>
                </ReviewProvider>
              </TransactionProvider>
            </UserProvider>
          </BookingProvider>
        </PropertyProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;