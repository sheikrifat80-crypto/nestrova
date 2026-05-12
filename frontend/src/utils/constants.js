export const AMENITIES = [
  { id: 'wifi', label: 'WiFi', icon: '📶' },
  { id: 'parking', label: 'Parking', icon: '🅿️' },
  { id: 'pool', label: 'Pool', icon: '🏊' },
  { id: 'gym', label: 'Gym', icon: '💪' },
  { id: 'ac', label: 'Air Conditioning', icon: '❄️' },
  { id: 'heating', label: 'Heating', icon: '🔥' },
  { id: 'washer', label: 'Washer', icon: '🧺' },
  { id: 'dryer', label: 'Dryer', icon: '🌬️' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { id: 'balcony', label: 'Balcony', icon: '🏠' },
  { id: 'garden', label: 'Garden', icon: '🌳' },
  { id: 'elevator', label: 'Elevator', icon: '🛗' },
  { id: 'security', label: 'Security', icon: '🔒' },
  { id: 'cctv', label: 'CCTV', icon: '📹' },
  { id: 'pet-friendly', label: 'Pet Friendly', icon: '🐕' }
];

export const PROPERTY_CATEGORIES = [
  { id: 'apartment', label: 'Apartment' },
  { id: 'house', label: 'House' },
  { id: 'villa', label: 'Villa' },
  { id: 'office', label: 'Office' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'storage', label: 'Storage' }
];

export const CANCELLATION_POLICIES = [
  { id: 'flexible', label: 'Flexible', description: 'Cancel up to 1 day before check-in' },
  { id: 'moderate', label: 'Moderate', description: 'Cancel up to 7 days before check-in' },
  { id: 'strict', label: 'Strict', description: 'Cancel up to 30 days before check-in' }
];

export const BOOKING_STATUS = [
  { id: 'pending', label: 'Pending', color: 'orange' },
  { id: 'confirmed', label: 'Confirmed', color: 'green' },
  { id: 'completed', label: 'Completed', color: 'blue' },
  { id: 'cancelled', label: 'Cancelled', color: 'red' },
  { id: 'disputed', label: 'Disputed', color: 'purple' }
];

export const PROPERTY_STATUS = [
  { id: 'active', label: 'Active', color: 'green' },
  { id: 'inactive', label: 'Inactive', color: 'gray' },
  { id: 'rented', label: 'Rented', color: 'blue' },
  { id: 'maintenance', label: 'Maintenance', color: 'yellow' }
];

export const TOKEN_PACKAGES = [
  {
    id: 'basic',
    name: 'Basic',
    amount: 10,
    tokens: 100,
    bonus: 0,
    bestFor: 'Trying it out'
  },
  {
    id: 'silver',
    name: 'Silver',
    amount: 25,
    tokens: 300,
    bonus: 10,
    bestFor: 'Occasional use'
  },
  {
    id: 'gold',
    name: 'Gold',
    amount: 50,
    tokens: 700,
    bonus: 50,
    bestFor: 'Regular use'
  },
  {
    id: 'platinum',
    name: 'Platinum',
    amount: 100,
    tokens: 1500,
    bonus: 150,
    bestFor: 'Premium benefits'
  }
];

export const USER_TYPES = [
  { id: 'renter', label: 'Renter' },
  { id: 'owner', label: 'Owner/Host' },
  { id: 'admin', label: 'Admin' }
];

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit/Debit Card' },
  { id: 'wallet', label: 'Wallet Balance' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'hybrid', label: 'Tokens + Card' }
];

export const TRANSACTION_TYPES = [
  { id: 'purchase', label: 'Token Purchase' },
  { id: 'booking', label: 'Booking' },
  { id: 'refund', label: 'Refund' },
  { id: 'withdrawal', label: 'Withdrawal' },
  { id: 'admin-credit', label: 'Admin Credit' }
];

export const RATING_CATEGORIES = [
  { id: 'cleanliness', label: 'Cleanliness', icon: '🧹' },
  { id: 'communication', label: 'Communication', icon: '💬' },
  { id: 'accuracy', label: 'Accuracy', icon: '✓' },
  { id: 'location', label: 'Location', icon: '📍' },
  { id: 'value', label: 'Value', icon: '💰' }
];

export const FEATURED_DURATION_OPTIONS = [
  { id: 7, label: '7 Days', price: 10 },
  { id: 30, label: '30 Days', price: 35 },
  { id: 90, label: '90 Days', price: 90 }
];

export const SORT_OPTIONS = [
  { id: 'newest', label: 'Newest First' },
  { id: 'price-low', label: 'Price: Low to High' },
  { id: 'price-high', label: 'Price: High to Low' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'popular', label: 'Most Popular' }
];

export const CITIES = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'Philadelphia',
  'San Antonio',
  'San Diego',
  'Dallas',
  'San Jose',
  'Austin',
  'Jacksonville',
  'Fort Worth',
  'Columbus',
  'Charlotte'
];

export const COUNTRIES = [
  'United States',
  'Canada',
  'Mexico',
  'United Kingdom',
  'Germany',
  'France',
  'Italy',
  'Spain',
  'Australia',
  'India',
  'Japan',
  'China',
  'Brazil',
  'South Africa'
];

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    ME: '/auth/me',
    PROFILE: '/auth/profile',
    PASSWORD: '/auth/change-password',
    LOGOUT: '/auth/logout'
  },
  PROPERTIES: {
    LIST: '/properties',
    DETAIL: '/properties/:id',
    CREATE: '/properties',
    UPDATE: '/properties/:id',
    DELETE: '/properties/:id',
    IMAGES: '/properties/:id/images',
    AVAILABILITY: '/properties/:id/availability',
    MY_PROPERTIES: '/properties/my-properties/all',
    STATUS: '/properties/:id/status'
  },
  BOOKINGS: {
    LIST: '/bookings',
    DETAIL: '/bookings/:id',
    CREATE: '/bookings',
    RENTER: '/bookings/user/renter',
    OWNER: '/bookings/user/owner',
    CANCEL: '/bookings/:id/cancel',
    CONFIRM: '/bookings/:id/confirm'
  },
  REVIEWS: {
    CREATE: '/reviews',
    PROPERTY: '/reviews/property/:id',
    USER: '/reviews/user/:userId',
    RESPOND: '/reviews/:id/respond',
    HELPFUL: '/reviews/:id/helpful',
    DELETE: '/reviews/:id'
  },
  USERS: {
    PROFILE: '/users/profile/:userId',
    SEARCH: '/users/search/all',
    STATS: '/users/stats/all',
    SAVED: '/users/saved/properties/all',
    SAVE: '/users/save-property',
    UNSAVE: '/users/saved/:propertyId',
    BECOME_HOST: '/users/become-host'
  },
  TRANSACTIONS: {
    LIST: '/transactions',
    PURCHASE: '/transactions/purchase-tokens',
    CONFIRM: '/transactions/confirm-purchase',
    WALLET: '/transactions/wallet/details',
    WITHDRAW: '/transactions/withdraw',
    STATS: '/transactions/stats/all'
  }
};

export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  SERVER: 'Server error. Please try again later.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'Resource not found.',
  INVALID_INPUT: 'Invalid input. Please check your data.',
  DUPLICATE: 'This resource already exists.',
  INSUFFICIENT_TOKENS: 'Insufficient tokens. Please purchase more.',
  BOOKING_CONFLICT: 'Property is already booked for selected dates.'
};

export const SUCCESS_MESSAGES = {
  LOGIN: 'You have been logged in successfully.',
  LOGOUT: 'You have been logged out successfully.',
  REGISTER: 'Account created successfully.',
  PROFILE_UPDATE: 'Profile updated successfully.',
  PASSWORD_CHANGE: 'Password changed successfully.',
  PROPERTY_CREATE: 'Property created successfully.',
  PROPERTY_UPDATE: 'Property updated successfully.',
  PROPERTY_DELETE: 'Property deleted successfully.',
  BOOKING_CREATE: 'Booking created successfully.',
  BOOKING_CANCEL: 'Booking cancelled successfully.',
  REVIEW_CREATE: 'Review posted successfully.'
};