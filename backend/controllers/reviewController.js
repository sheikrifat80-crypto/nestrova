const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');

exports.createReview = async (req, res) => {
  try {
    const {
      bookingId,
      rating,
      title,
      comment,
      highlights,
      issues,
      wouldRecommend
    } = req.body;

    if (!bookingId || !rating || !title || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!rating.overall || !rating.cleanliness || !rating.communication || !rating.accuracy || !rating.location || !rating.value) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all rating categories'
      });
    }

    const booking = await Booking.findById(bookingId)
      .populate('property')
      .populate('renter')
      .populate('owner');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.renter._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the renter can leave a review'
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot review a cancelled booking'
      });
    }

    const checkOutDate = new Date(booking.checkOutDate);
    const currentDate = new Date();

    if (currentDate < checkOutDate) {
      return res.status(400).json({
        success: false,
        message: 'You can only review after checkout'
      });
    }

    if (booking.isReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this booking'
      });
    }

    const review = await Review.create({
      booking: bookingId,
      property: booking.property._id,
      reviewer: req.user.id,
      reviewee: booking.owner._id,
      rating,
      title,
      comment,
      highlights: highlights || [],
      issues: issues || [],
      wouldRecommend: wouldRecommend !== undefined ? wouldRecommend : true
    });

    booking.review = review._id;
    booking.isReviewed = true;
    await booking.save();

    const property = booking.property;
    const propertyReviews = await Review.find({ property: property._id });

    const totalRating = propertyReviews.reduce((sum, r) => sum + r.rating.overall, 0);
    property.averageRating = (totalRating / propertyReviews.length).toFixed(1);
    property.totalReviews = propertyReviews.length;
    await property.save();

    const owner = booking.owner;
    const ownerReviews = await Review.find({ reviewee: owner._id });

    const totalOwnerRating = ownerReviews.reduce((sum, r) => sum + r.rating.overall, 0);
    owner.rating = (totalOwnerRating / ownerReviews.length).toFixed(1);
    owner.totalReviews = ownerReviews.length;
    await owner.save();

    const populatedReview = await review
      .populate('reviewer', 'fullName profileImage')
      .populate('property', 'title');

    return res.status(201).json({
      success: true,
      message: 'Review created successfully',
      review: populatedReview
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getPropertyReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, sortBy = 'recent' } = req.query;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    let sortOption = { createdAt: -1 };

    if (sortBy === 'highest') {
      sortOption = { 'rating.overall': -1 };
    } else if (sortBy === 'lowest') {
      sortOption = { 'rating.overall': 1 };
    } else if (sortBy === 'helpful') {
      sortOption = { helpful: -1 };
    }

    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      property: id,
      visibility: 'public'
    })
      .populate('reviewer', 'fullName profileImage')
      .limit(limit)
      .skip(skip)
      .sort(sortOption);

    const total = await Review.countDocuments({
      property: id,
      visibility: 'public'
    });

    const ratingDistribution = await Review.aggregate([
      {
        $match: { property: property._id, visibility: 'public' }
      },
      {
        $group: {
          _id: '$rating.overall',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: -1 }
      }
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      ratingDistribution,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getUserReviews = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const skip = (page - 1) * limit;

    const reviews = await Review.find({
      reviewee: userId,
      visibility: 'public'
    })
      .populate('reviewer', 'fullName profileImage')
      .populate('property', 'title images')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({
      reviewee: userId,
      visibility: 'public'
    });

    const avgRating = await Review.aggregate([
      {
        $match: { reviewee: user._id, visibility: 'public' }
      },
      {
        $group: {
          _id: null,
          avgOverall: { $avg: '$rating.overall' },
          avgCleanliness: { $avg: '$rating.cleanliness' },
          avgCommunication: { $avg: '$rating.communication' },
          avgAccuracy: { $avg: '$rating.accuracy' },
          avgLocation: { $avg: '$rating.location' },
          avgValue: { $avg: '$rating.value' }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      reviews,
      statistics: avgRating[0] || {},
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.respondToReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { response } = req.body;

    if (!response) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a response'
      });
    }

    const review = await Review.findById(id).populate('reviewee');

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.reviewee._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only respond to reviews about you'
      });
    }

    review.response = {
      content: response,
      respondedAt: new Date(),
      respondedBy: req.user.id
    };

    await review.save();

    const updatedReview = await review
      .populate('reviewer', 'fullName profileImage')
      .populate('response.respondedBy', 'fullName profileImage');

    return res.status(200).json({
      success: true,
      message: 'Response added successfully',
      review: updatedReview
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.markReviewHelpful = async (req, res) => {
  try {
    const { id } = req.params;
    const { helpful } = req.body;

    if (helpful === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please specify if review is helpful or not'
      });
    }

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (helpful) {
      review.helpful += 1;
    } else {
      review.unhelpful += 1;
    }

    await review.save();

    return res.status(200).json({
      success: true,
      message: 'Thank you for your feedback',
      review
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (review.reviewer.toString() !== req.user.id.toString() && req.user.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own reviews'
      });
    }

    const booking = await Booking.findById(review.booking);
    booking.review = null;
    booking.isReviewed = false;
    await booking.save();

    const property = await Property.findById(review.property);
    const propertyReviews = await Review.find({
      property: property._id,
      _id: { $ne: id }
    });

    if (propertyReviews.length > 0) {
      const totalRating = propertyReviews.reduce((sum, r) => sum + r.rating.overall, 0);
      property.averageRating = (totalRating / propertyReviews.length).toFixed(1);
      property.totalReviews = propertyReviews.length;
    } else {
      property.averageRating = 0;
      property.totalReviews = 0;
    }

    await property.save();

    await Review.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};