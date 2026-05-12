const validateEmail = (email) => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

const validatePassword = (password) => {
  return password.length >= 8;
};

const validateCoordinates = (coordinates) => {
  return Array.isArray(coordinates) && coordinates.length === 2 && 
         coordinates[0] >= -180 && coordinates[0] <= 180 &&
         coordinates[1] >= -90 && coordinates[1] <= 90;
};

const validateDateRange = (checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  return checkOutDate > checkInDate;
};

const validateRating = (rating) => {
  return rating >= 1 && rating <= 5;
};

const validatePricePerDay = (price) => {
  return price > 0 && Number.isFinite(price);
};

const calculateNights = (checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  return Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
};

const calculateTotalPrice = (pricePerDay, nights, cleaningFeePercent = 0.05, serviceFeePercent = 0.1) => {
  const basePrice = pricePerDay * nights;
  const cleaningFee = basePrice * cleaningFeePercent;
  const serviceFee = basePrice * serviceFeePercent;
  return {
    basePrice: Math.round(basePrice * 100) / 100,
    cleaningFee: Math.round(cleaningFee * 100) / 100,
    serviceFee: Math.round(serviceFee * 100) / 100,
    totalPrice: Math.round((basePrice + cleaningFee + serviceFee) * 100) / 100
  };
};

const validateAmenities = (amenities) => {
  const validAmenities = [
    'wifi',
    'parking',
    'pool',
    'gym',
    'ac',
    'heating',
    'washer',
    'dryer',
    'kitchen',
    'balcony',
    'garden',
    'elevator',
    'security',
    'cctv',
    'pet-friendly'
  ];
  return Array.isArray(amenities) && amenities.every((a) => validAmenities.includes(a));
};

const validatePropertyCategory = (category) => {
  const validCategories = ['apartment', 'house', 'villa', 'office', 'commercial', 'storage'];
  return validCategories.includes(category);
};

const validateCancellationPolicy = (policy) => {
  const validPolicies = ['flexible', 'moderate', 'strict'];
  return validPolicies.includes(policy);
};

const calculateRefund = (totalPrice, cancellationPolicy, daysUntilCheckIn) => {
  if (cancellationPolicy === 'flexible') {
    return totalPrice;
  } else if (cancellationPolicy === 'moderate') {
    if (daysUntilCheckIn >= 7) {
      return totalPrice * 0.75;
    } else if (daysUntilCheckIn >= 3) {
      return totalPrice * 0.5;
    }
    return 0;
  } else if (cancellationPolicy === 'strict') {
    if (daysUntilCheckIn >= 30) {
      return totalPrice * 0.5;
    }
    return 0;
  }
  return 0;
};

module.exports = {
  validateEmail,
  validatePhone,
  validatePassword,
  validateCoordinates,
  validateDateRange,
  validateRating,
  validatePricePerDay,
  calculateNights,
  calculateTotalPrice,
  validateAmenities,
  validatePropertyCategory,
  validateCancellationPolicy,
  calculateRefund
};