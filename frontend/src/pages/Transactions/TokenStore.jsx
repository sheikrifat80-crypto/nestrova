import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Zap, Sparkles } from 'lucide-react';
import { useTransaction } from '../../context/TransactionContext';
import { useAuth } from '../../context/AuthContext';
import { TOKEN_PACKAGES } from '../../utils/constants';
import { formatPrice } from '../../utils/helpers';
import './TokenStore.css';

const TokenStore = () => {
  const { purchaseTokens } = useTransaction();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePurchase = async (packageId) => {
    try {
      setLoading(true);
      setError('');
      setSelectedPackage(packageId);

      const result = await purchaseTokens(packageId);

      // Redirect to Stripe checkout
      // This would typically redirect to a Stripe hosted checkout or use Stripe Elements
      console.log('Payment intent created:', result);

      // Mock redirect to payment
      setTimeout(() => {
        alert('Redirecting to payment page...');
      }, 500);
    } catch (err) {
      setError(err.message);
      setSelectedPackage(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="token-store-page">
      <div className="store-header">
        <h1>Token Store</h1>
        <p>Purchase tokens to unlock premium features and book properties</p>
        {user && (
          <div className="current-tokens">
            <Zap size={20} />
            <span>You have {user.tokens} tokens</span>
          </div>
        )}
      </div>

      <div className="store-container">
        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        <div className="packages-grid">
          {TOKEN_PACKAGES.map((pkg, index) => (
            <div
              key={pkg.id}
              className={`package-card ${pkg.id === 'platinum' ? 'featured' : ''}`}
            >
              {pkg.id === 'platinum' && (
                <div className="featured-badge">
                  <Sparkles size={16} />
                  Most Popular
                </div>
              )}

              <div className="package-header">
                <h3>{pkg.name}</h3>
                <p className="best-for">{pkg.bestFor}</p>
              </div>

              <div className="package-price">
                <span className="price">{formatPrice(pkg.amount)}</span>
                <span className="period">One-time</span>
              </div>

              <div className="token-display">
                <div className="token-count">{pkg.tokens}</div>
                <div className="token-label">Tokens</div>
                {pkg.bonus > 0 && (
                  <div className="bonus-label">+{pkg.bonus} Bonus</div>
                )}
              </div>

              <div className="package-features">
                <div className="feature">
                  <Check size={16} />
                  <span>{pkg.tokens} tokens</span>
                </div>
                {pkg.bonus > 0 && (
                  <div className="feature bonus">
                    <Sparkles size={16} />
                    <span>{pkg.bonus} bonus tokens</span>
                  </div>
                )}
                <div className="feature">
                  <Check size={16} />
                  <span>Instant delivery</span>
                </div>
                <div className="feature">
                  <Check size={16} />
                  <span>No expiration</span>
                </div>
              </div>

              <button
                className={`btn-purchase ${selectedPackage === pkg.id ? 'loading' : ''}`}
                onClick={() => handlePurchase(pkg.id)}
                disabled={loading && selectedPackage !== pkg.id}
              >
                {loading && selectedPackage === pkg.id ? (
                  <>
                    <div className="spinner-small"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Zap size={16} />
                    Buy Now
                  </>
                )}
              </button>

              {index === 1 && (
                <p className="save-label">Save 20%</p>
              )}
              {index === 2 && (
                <p className="save-label">Save 30%</p>
              )}
              {index === 3 && (
                <p className="save-label">Save 50%</p>
              )}
            </div>
          ))}
        </div>

        <div className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-grid">
            <div className="faq-item">
              <h4>How do tokens work?</h4>
              <p>Tokens are used to book properties on RentalHub. Each property lists its token cost for specific dates.</p>
            </div>
            <div className="faq-item">
              <h4>Do tokens expire?</h4>
              <p>No, your tokens never expire. Use them whenever you want to book a property.</p>
            </div>
            <div className="faq-item">
              <h4>Can I get a refund?</h4>
              <p>Token purchases are non-refundable. However, cancelled bookings may result in a token refund based on the property's cancellation policy.</p>
            </div>
            <div className="faq-item">
              <h4>What are bonus tokens?</h4>
              <p>Bonus tokens are extra tokens given free when you purchase certain packages as a thank you for choosing us.</p>
            </div>
          </div>
        </div>

        <div className="info-section">
          <div className="info-card">
            <h3>Secure Payment</h3>
            <p>All payments are processed securely through Stripe with encrypted connections.</p>
          </div>
          <div className="info-card">
            <h3>Instant Delivery</h3>
            <p>Tokens are added to your account immediately after successful payment.</p>
          </div>
          <div className="info-card">
            <h3>24/7 Support</h3>
            <p>Need help? Our support team is available around the clock to assist you.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenStore;