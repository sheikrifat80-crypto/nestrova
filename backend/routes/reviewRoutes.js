const express = require('express');
const {
  createReview,
  getPropertyReviews,
  getUserReviews,
  respondToReview,
  markReviewHelpful,
  deleteReview
} = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, createReview);
router.get('/property/:id', getPropertyReviews);
router.get('/user/:userId', getUserReviews);
router.patch('/:id/respond', authenticate, respondToReview);
router.patch('/:id/helpful', markReviewHelpful);
router.delete('/:id', authenticate, deleteReview);

module.exports = router;