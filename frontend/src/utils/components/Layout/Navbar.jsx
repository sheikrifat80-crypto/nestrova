import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Home, LogOut, User, Zap, MoreVertical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Home size={28} className="logo-icon" />
          <span>RentalHub</span>
        </Link>

        <div className="navbar-menu">
          <Link to="/" className="navbar-item">
            Explore
          </Link>
          <Link to="/how-it-works" className="navbar-item">
            How It Works
          </Link>

          {user && user.userType === 'owner' && (
            <Link to="/host-dashboard" className="navbar-item">
              Host Dashboard
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {!token ? (
            <>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Sign Up
              </Link>
            </>
          ) : (
            <div className="user-menu">
              <button className="btn-tokens">
                <Zap size={18} />
                <span>{user?.tokens || 0}</span>
              </button>

              <div className="user-profile">
                <img
                  src={user?.profileImage}
                  alt={user?.fullName}
                  className="user-avatar"
                />
                <button
                  className="menu-trigger"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                >
                  <MoreVertical size={18} />
                </button>

                {isUserMenuOpen && (
                  <div className="user-dropdown">
                    <Link to={`/profile/${user?.id}`} className="dropdown-item">
                      <User size={18} />
                      My Profile
                    </Link>
                    {user?.userType === 'renter' && (
                      <Link to="/become-host" className="dropdown-item">
                        Become a Host
                      </Link>
                    )}
                    <Link to="/my-bookings" className="dropdown-item">
                      My Bookings
                    </Link>
                    <Link to="/saved-properties" className="dropdown-item">
                      Saved Properties
                    </Link>
                    <Link to="/tokens" className="dropdown-item">
                      <Zap size={18} />
                      Token Store
                    </Link>
                    <Link to="/account-settings" className="dropdown-item">
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="dropdown-item logout"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <button
            className="navbar-toggle"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="navbar-mobile">
          <Link to="/" className="navbar-mobile-item">
            Explore
          </Link>
          <Link to="/how-it-works" className="navbar-mobile-item">
            How It Works
          </Link>
          {user && user.userType === 'owner' && (
            <Link to="/host-dashboard" className="navbar-mobile-item">
              Host Dashboard
            </Link>
          )}
          {!token ? (
            <>
              <Link to="/login" className="btn-secondary-full">
                Login
              </Link>
              <Link to="/register" className="btn-primary-full">
                Sign Up
              </Link>
            </>
          ) : (
            <button onClick={handleLogout} className="btn-secondary-full">
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;