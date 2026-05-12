const AMENITIES_LIST = [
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

const PROPERTY_CATEGORIES = [
  'apartment',
  'house',
  'villa',
  'office',
  'commercial',
  'storage'
];

const USER_TYPES = ['renter', 'owner', 'admin'];

const CANCELLATION_POLICIES = ['flexible', 'moderate', 'strict'];

const BOOKING_STATUS = ['pending', 'confirmed', 'completed', 'cancelled', 'disputed'];

const TRANSACTION_TYPES = ['purchase', 'booking', 'refund', 'withdrawal', 'admin-credit'];

const TRANSACTION_STATUS = ['pending', 'completed', 'failed', 'cancelled'];

const TOKEN_PACKAGES = {
  basic: { amount: 10, tokens: 100, bonus: 0 },
  silver: { amount: 25, tokens: 300, bonus: 10 },
  gold: { amount: 50, tokens: 700, bonus: 50 },
  platinum: { amount: 100, tokens: 1500, bonus: 150 }
};

const SERVICE_FEE_PERCENT = 0.1;

const CLEANING_FEE_PERCENT = 0.05;

const MIN_WITHDRAWAL = 10;

const MAX_UPLOAD_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const PASSWORD_MIN_LENGTH = 8;

const PHONE_REGEX = /^[+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;

const EMAIL_REGEX = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

module.exports = {
  AMENITIES_LIST,
  PROPERTY_CATEGORIES,
  USER_TYPES,
  CANCELLATION_POLICIES,
  BOOKING_STATUS,
  TRANSACTION_TYPES,
  TRANSACTION_STATUS,
  TOKEN_PACKAGES,
  SERVICE_FEE_PERCENT,
  CLEANING_FEE_PERCENT,
  MIN_WITHDRAWAL,
  MAX_UPLOAD_SIZE,
  ALLOWED_IMAGE_TYPES,
  PASSWORD_MIN_LENGTH,
  PHONE_REGEX,
  EMAIL_REGEX
};