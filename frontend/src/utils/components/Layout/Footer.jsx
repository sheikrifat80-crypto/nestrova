import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3>About RentalHub</h3>
            <p>
              RentalHub is a premium rental marketplace connecting property owners with tenants.
              We make property rental simple, secure, and transparent.
            </p>
            <div className="social-links">
              <a href="#" className="social-link"><Facebook size={18} /></a>
              <a href="#" className="social-link"><Twitter size={18} /></a>
              <a href="#" className="social-link"><Instagram size={18} /></a>
              <a href="#" className="social-link"><Linkedin size={18} /></a>
            </div>
          </div>

          <div className="footer-section">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/explore">Explore Properties</Link></li>
              <li><Link to="/how-it-works">How It Works</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/blog">Blog</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>For Renters</h3>
            <ul>
              <li><Link to="/browse">Browse Properties</Link></li>
              <li><Link to="/my-bookings">My Bookings</Link></li>
              <li><Link to="/saved-properties">Saved Properties</Link></li>
              <li><Link to="/reviews">Reviews</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>For Hosts</h3>
            <ul>
              <li><Link to="/become-host">Become a Host</Link></li>
              <li><Link to="/host-dashboard">Host Dashboard</Link></li>
              <li><Link to="/host-guides">Host Guides</Link></li>
              <li><Link to="/host-support">Support</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h3>Contact Us</h3>
            <div className="contact-info">
              <div className="contact-item">
                <Phone size={18} />
                <span>+1 (800) 123-4567</span>
              </div>
              <div className="contact-item">
                <Mail size={18} />
                <span>support@rentalhub.com</span>
              </div>
              <div className="contact-item">
                <MapPin size={18} />
                <span>New York, USA</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/cookies">Cookie Policy</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <p className="copyright">
            © 2024 RentalHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;