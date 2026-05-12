const express = require('express');
const {
  register,
  login,
  getCurrentUser,
  updateProfile,
  changePassword,
  logout
} = require('../controllers/authController');
const { authenticate, sanitizeInput, rateLimitCheck } = require('../middleware/auth');

const router = express.Router();

router.post('/register', sanitizeInput, rateLimitCheck(5, 60000), register);
router.post('/login', sanitizeInput, rateLimitCheck(10, 60000), login);
router.get('/me', authenticate, getCurrentUser);
router.put('/profile', authenticate, sanitizeInput, updateProfile);
router.put('/change-password', authenticate, changePassword);
router.post('/logout', authenticate, logout);

module.exports = router;