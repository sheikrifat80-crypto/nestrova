import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Plus, X, AlertCircle } from 'lucide-react';
import { useProperty } from '../../context/PropertyContext';
import { useAuth } from '../../context/AuthContext';
import { AMENITIES, PROPERTY_CATEGORIES, CANCELLATION_POLICIES } from '../../utils/constants';
import './CreateProperty.css';

const CreateProperty = () => {
  const navigate = useNavigate();
  const { createProperty, loading } = useProperty();
  const { user } = useAuth();

  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'apartment',
    pricePerDay: '',
    pricePerWeek: '',
    pricePerMonth: '',
    bedrooms: '',
    bathrooms: '',
    squareFeet: '',
    maxGuests: '',
    minimumStay: '1',
    instantBooking: false,
    cancellationPolicy: 'moderate',
    tokenCost: '',
    location: {
      address: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      coordinates: [0, 0]
    },
    amenities: []
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleImageUpload = (e) => {
    const files = e.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const reader = new FileReader();
        reader.onload = (event) => {
          setImages((prev) => [...prev, event.target.result]);
        };
        reader.readAsDataURL(files[i]);
      }
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const validateStep = () => {
    setError('');

    if (step === 1) {
      if (!formData.title.trim()) {
        setError('Property title is required');
        return false;
      }
      if (!formData.description.trim()) {
        setError('Description is required');
        return false;
      }
      if (!formData.location.address.trim()) {
        setError('Address is required');
        return false;
      }
    }

    if (step === 2) {
      if (!formData.pricePerDay) {
        setError('Price per day is required');
        return false;
      }
      if (!formData.bedrooms || !formData.bathrooms || !formData.maxGuests) {
        setError('All basic info is required');
        return false;
      }
    }

    if (step === 3) {
      if (!formData.tokenCost) {
        setError('Token cost is required');
        return false;
      }
      if (images.length === 0) {
        setError('At least one image is required');
        return false;
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep()) {
      return;
    }

    try {
      await createProperty(formData);
      navigate('/host-dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user || user.userType !== 'owner') {
    return (
      <div className="access-denied">
        <h2>Access Denied</h2>
        <p>Only hosts can create properties</p>
      </div>
    );
  }

  return (
    <div className="create-property-page">
      <div className="form-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </button>
        <h1>Create New Listing</h1>
        <div className="progress-bar">
          <div className="progress" style={{ width: `${(step / 3) * 100}%` }}></div>
        </div>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="property-form">
          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="form-step">
              <h2>Basic Information</h2>

              <div className="form-group">
                <label htmlFor="title">Property Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g., Luxury Apartment in Downtown"
                  maxLength="100"
                />
                <span className="char-count">{formData.title.length}/100</span>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your property..."
                  maxLength="2000"
                  rows="6"
                ></textarea>
                <span className="char-count">{formData.description.length}/2000</span>
              </div>

              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="address">Address *</label>
                  <input
                    type="text"
                    id="address"
                    name="location.address"
                    value={formData.location.address}
                    onChange={handleInputChange}
                    placeholder="Street address"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="city">City *</label>
                  <input
                    type="text"
                    id="city"
                    name="location.city"
                    value={formData.location.city}
                    onChange={handleInputChange}
                    placeholder="City"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="state">State *</label>
                  <input
                    type="text"
                    id="state"
                    name="location.state"
                    value={formData.location.state}
                    onChange={handleInputChange}
                    placeholder="State"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="zipCode">Zip Code</label>
                  <input
                    type="text"
                    id="zipCode"
                    name="location.zipCode"
                    value={formData.location.zipCode}
                    onChange={handleInputChange}
                    placeholder="Zip code"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="form-step">
              <h2>Pricing & Details</h2>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pricePerDay">Price Per Day ($) *</label>
                  <input
                    type="number"
                    id="pricePerDay"
                    name="pricePerDay"
                    value={formData.pricePerDay}
                    onChange={handleInputChange}
                    placeholder="e.g., 150"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="pricePerWeek">Price Per Week ($)</label>
                  <input
                    type="number"
                    id="pricePerWeek"
                    name="pricePerWeek"
                    value={formData.pricePerWeek}
                    onChange={handleInputChange}
                    placeholder="e.g., 900"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="pricePerMonth">Price Per Month ($)</label>
                  <input
                    type="number"
                    id="pricePerMonth"
                    name="pricePerMonth"
                    value={formData.pricePerMonth}
                    onChange={handleInputChange}
                    placeholder="e.g., 3600"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="tokenCost">Token Cost Per Night *</label>
                  <input
                    type="number"
                    id="tokenCost"
                    name="tokenCost"
                    value={formData.tokenCost}
                    onChange={handleInputChange}
                    placeholder="e.g., 50"
                    min="1"
                    step="1"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="bedrooms">Bedrooms *</label>
                  <input
                    type="number"
                    id="bedrooms"
                    name="bedrooms"
                    value={formData.bedrooms}
                    onChange={handleInputChange}
                    min="0"
                    step="1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="bathrooms">Bathrooms *</label>
                  <input
                    type="number"
                    id="bathrooms"
                    name="bathrooms"
                    value={formData.bathrooms}
                    onChange={handleInputChange}
                    min="0"
                    step="0.5"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="maxGuests">Max Guests *</label>
                  <input
                    type="number"
                    id="maxGuests"
                    name="maxGuests"
                    value={formData.maxGuests}
                    onChange={handleInputChange}
                    min="1"
                    step="1"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="squareFeet">Square Feet</label>
                  <input
                    type="number"
                    id="squareFeet"
                    name="squareFeet"
                    value={formData.squareFeet}
                    onChange={handleInputChange}
                    placeholder="e.g., 1500"
                    min="0"
                    step="1"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="minimumStay">Minimum Stay (nights)</label>
                  <input
                    type="number"
                    id="minimumStay"
                    name="minimumStay"
                    value={formData.minimumStay}
                    onChange={handleInputChange}
                    min="1"
                    step="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="cancellationPolicy">Cancellation Policy</label>
                <select
                  id="cancellationPolicy"
                  name="cancellationPolicy"
                  value={formData.cancellationPolicy}
                  onChange={handleInputChange}
                >
                  {CANCELLATION_POLICIES.map((policy) => (
                    <option key={policy.id} value={policy.id}>
                      {policy.label} - {policy.description}
                    </option>
                  ))}
                </select>
              </div>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="instantBooking"
                  checked={formData.instantBooking}
                  onChange={handleInputChange}
                />
                <span>Allow instant booking without approval</span>
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="form-step">
              <h2>Amenities & Images</h2>

              <div className="form-group">
                <label>Amenities</label>
                <div className="amenities-grid">
                  {AMENITIES.map((amenity) => (
                    <label key={amenity.id} className="amenity-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity.id)}
                        onChange={() => handleAmenityToggle(amenity.id)}
                      />
                      <span className="amenity-label">
                        {amenity.icon} {amenity.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Property Images *</label>
                <div className="image-upload">
                  <input
                    type="file"
                    id="images"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    hidden
                  />
                  <label htmlFor="images" className="upload-label">
                    <Upload size={24} />
                    <span>Click to upload images or drag and drop</span>
                  </label>
                </div>

                {images.length > 0 && (
                  <div className="images-preview">
                    {images.map((image, index) => (
                      <div key={index} className="image-preview">
                        <img src={image} alt={`Preview ${index + 1}`} />
                        <button
                          type="button"
                          className="remove-image"
                          onClick={() => handleRemoveImage(index)}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="form-actions">
            {step > 1 && (
              <button type="button" className="btn-secondary" onClick={handlePrev}>
                Previous
              </button>
            )}
            {step < 3 ? (
              <button type="button" className="btn-primary" onClick={handleNext}>
                Next
              </button>
            ) : (
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Listing'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProperty;