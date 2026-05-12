export const formatPrice = (price, currency = 'USD') => {
  const currencySymbols = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    AUD: 'A$'
  };

  return `${currencySymbols[currency] || '$'}${price.toFixed(2)}`;
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const calculateNights = (checkIn, checkOut) => {
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  return Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
};

export const calculateTotalPrice = (pricePerDay, nights) => {
  const basePrice = pricePerDay * nights;
  const cleaningFee = basePrice * 0.05;
  const serviceFee = basePrice * 0.1;
  return {
    basePrice: Math.round(basePrice * 100) / 100,
    cleaningFee: Math.round(cleaningFee * 100) / 100,
    serviceFee: Math.round(serviceFee * 100) / 100,
    totalPrice: Math.round((basePrice + cleaningFee + serviceFee) * 100) / 100
  };
};

export const truncateText = (text, length = 100) => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

export const getInitials = (firstName, lastName) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export const validateEmail = (email) => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone);
};

export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const getAmenityIcon = (amenity) => {
  const amenityIcons = {
    wifi: '📶',
    parking: '🅿️',
    pool: '🏊',
    gym: '💪',
    ac: '❄️',
    heating: '🔥',
    washer: '🧺',
    dryer: '🌬️',
    kitchen: '🍳',
    balcony: '🏠',
    garden: '🌳',
    elevator: '🛗',
    security: '🔒',
    cctv: '📹',
    'pet-friendly': '🐕'
  };
  return amenityIcons[amenity] || '✓';
};

export const getCategoryColor = (category) => {
  const colors = {
    apartment: 'bg-blue-100 text-blue-800',
    house: 'bg-green-100 text-green-800',
    villa: 'bg-purple-100 text-purple-800',
    office: 'bg-orange-100 text-orange-800',
    commercial: 'bg-red-100 text-red-800',
    storage: 'bg-gray-100 text-gray-800'
  };
  return colors[category] || 'bg-gray-100 text-gray-800';
};

export const getStatusColor = (status) => {
  const colors = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    rented: 'bg-blue-100 text-blue-800',
    maintenance: 'bg-yellow-100 text-yellow-800',
    pending: 'bg-orange-100 text-orange-800',
    confirmed: 'bg-green-100 text-green-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
    disputed: 'bg-purple-100 text-purple-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amount);
};

export const calculateAverageRating = (ratings) => {
  if (!ratings || ratings.length === 0) return 0;
  const sum = ratings.reduce((a, b) => a + b, 0);
  return (sum / ratings.length).toFixed(1);
};

export const getStarArray = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars.push('full');
    } else if (i - rating < 1) {
      stars.push('half');
    } else {
      stars.push('empty');
    }
  }
  return stars;
};

export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

export const throttle = (func, limit) => {
  let lastFunc;
  let lastRan;
  return (...args) => {
    if (!lastRan) {
      func(...args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if (Date.now() - lastRan >= limit) {
          func(...args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  };
};

export const calculateBookingStats = (bookings) => {
  const stats = {
    total: bookings.length,
    completed: 0,
    cancelled: 0,
    pending: 0,
    confirmed: 0,
    totalEarnings: 0
  };

  bookings.forEach((booking) => {
    stats[booking.status] = (stats[booking.status] || 0) + 1;
    if (booking.status === 'completed') {
      stats.totalEarnings += booking.totalPrice;
    }
  });

  return stats;
};

export const sortArrayByDate = (array, dateField, order = 'desc') => {
  return [...array].sort((a, b) => {
    const dateA = new Date(a[dateField]);
    const dateB = new Date(b[dateField]);
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
};

export const filterArrayByProperty = (array, property, value) => {
  return array.filter((item) => item[property] === value);
};

export const getReadableStatus = (status) => {
  const statusMap = {
    pending: 'Awaiting Confirmation',
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
    disputed: 'Disputed',
    active: 'Active',
    inactive: 'Inactive',
    rented: 'Rented',
    maintenance: 'Under Maintenance'
  };
  return statusMap[status] || status;
};

export const calculateDaysBetween = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isUpcoming = (date) => {
  return new Date(date) > new Date();
};

export const isPast = (date) => {
  return new Date(date) < new Date();
};