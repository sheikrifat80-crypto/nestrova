const express = require('express');
const {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  addPropertyImage,
  removePropertyImage,
  getAvailability,
  getOwnerProperties,
  togglePropertyStatus
} = require('../controllers/propertyController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, authorize('owner', 'admin'), createProperty);
router.get('/', optionalAuth, getProperties);
router.get('/my-properties/all', authenticate, authorize('owner', 'admin'), getOwnerProperties);
router.get('/:id', optionalAuth, getPropertyById);
router.put('/:id', authenticate, authorize('owner', 'admin'), updateProperty);
router.delete('/:id', authenticate, authorize('owner', 'admin'), deleteProperty);
router.post('/:id/images', authenticate, authorize('owner', 'admin'), addPropertyImage);
router.delete('/:id/images/:imageIndex', authenticate, authorize('owner', 'admin'), removePropertyImage);
router.get('/:id/availability', getAvailability);
router.patch('/:id/status', authenticate, authorize('owner', 'admin'), togglePropertyStatus);

module.exports = router;
