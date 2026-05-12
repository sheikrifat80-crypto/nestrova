const express = require('express');
const {
  getUserProfile,
  searchUsers,
  saveProperty,
  removeSavedProperty,
  getSavedProperties,
  getUserStats,
  becomeHost
} = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/profile/:userId', getUserProfile);
router.get('/search/all', searchUsers);
router.post('/save-property', authenticate, saveProperty);
router.delete('/saved/:propertyId', authenticate, removeSavedProperty);
router.get('/saved/properties/all', authenticate, getSavedProperties);
router.get('/stats/all', authenticate, getUserStats);
router.post('/become-host', authenticate, becomeHost);

module.exports = router;