const express = require('express');
const {
  createBooking,
  getBookingById,
  getRenterBookings,
  getOwnerBookings,
  cancelBooking,
  confirmBooking
} = require('../controllers/bookingController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, createBooking);
router.get('/:id', authenticate, getBookingById);
router.get('/user/renter', authenticate, getRenterBookings);
router.get('/user/owner', authenticate, getOwnerBookings);
router.patch('/:id/cancel', authenticate, cancelBooking);
router.patch('/:id/confirm', authenticate, confirmBooking);

module.exports = router;