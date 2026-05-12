import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Home size={28} />
          <span>RentalHub</span>
        </Link>
        <div className="navbar-menu">
          <Link to="/">Explore</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;