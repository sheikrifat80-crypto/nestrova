const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');

exports.getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select('-password -verificationToken -ipHistory')
      .populate('savedListings');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    let propertyCount = 0;
    let completedBookings = 0;

    if (user.userType === 'owner') {
      propertyCount = await Property.countDocuments({ owner: userId });
    }

    completedBookings = await Booking.countDocuments({
      $or: [
        { renter: userId, status: 'completed' },
        { owner: userId, status: 'completed' }
      ]
    });

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        fullName: user.fullName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        userType: user.userType,
        profileImage: user.profileImage,
        bio: user.bio,
        rating: user.rating,
        totalReviews: user.totalReviews,
        isVerified: user.isVerified,
        address: user.address,
        createdAt: user.createdAt,
        propertyCount,
        completedBookings
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.searchUsers = async (req, res) => {
  try {
    const { search, userType, minRating, page = 1, limit = 10 } = req.query;

    const filter = { accountStatus: 'active' };

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (userType) filter.userType = userType;

    if (minRating) filter.rating = { $gte: parseFloat(minRating) };

    const skip = (page - 1) * limit;

    const users = await User.find(filter)
      .select('-password -verificationToken -ipHistory -wallet -tokens')
      .limit(limit)
      .skip(skip)
      .sort({ rating: -1, createdAt: -1 });

    const total = await User.countDocuments(filter);

    return res.status(200).json({
      success: true,
      users,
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

exports.saveProperty = async (req, res) => {
  try {
    const { propertyId } = req.body;

    const property = await Property.findById(propertyId);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const user = await User.findById(req.user.id);

    if (user.savedListings.includes(propertyId)) {
      return res.status(400).json({
        success: false,
        message: 'Property already saved'
      });
    }

    user.savedListings.push(propertyId);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Property saved successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.removeSavedProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const user = await User.findById(req.user.id);

    if (!user.savedListings.includes(propertyId)) {
      return res.status(400).json({
        success: false,
        message: 'Property not in saved list'
      });
    }

    user.savedListings = user.savedListings.filter(
      (id) => id.toString() !== propertyId.toString()
    );

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Property removed from saved list'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getSavedProperties = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    const user = await User.findById(req.user.id)
      .populate({
        path: 'savedListings',
        populate: {
          path: 'owner',
          select: 'fullName profileImage rating'
        }
      })
      .slice('savedListings', [skip, limit]);

    const total = user.savedListings.length;
    const userFull = await User.findById(req.user.id);

    return res.status(200).json({
      success: true,
      properties: user.savedListings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: userFull.savedListings.length,
        pages: Math.ceil(userFull.savedListings.length / limit)
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getUserStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const totalBookings = await Booking.countDocuments({
      $or: [
        { renter: req.user.id },
        { owner: req.user.id }
      ]
    });

    const completedBookings = await Booking.countDocuments({
      $or: [
        { renter: req.user.id, status: 'completed' },
        { owner: req.user.id, status: 'completed' }
      ]
    });

    const cancelledBookings = await Booking.countDocuments({
      $or: [
        { renter: req.user.id, status: 'cancelled' },
        { owner: req.user.id, status: 'cancelled' }
      ]
    });

    const properties = await Property.countDocuments({ owner: req.user.id });

    const savedProperties = user.savedListings.length;

    const hostEarnings = await Booking.aggregate([
      {
        $match: {
          owner: user._id,
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$totalPrice' },
          totalTokens: { $sum: '$tokensCost' }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        completedBookings,
        cancelledBookings,
        properties,
        savedProperties,
        tokens: user.tokens,
        walletBalance: user.wallet.balance,
        hostEarnings: hostEarnings[0] || { totalEarnings: 0, totalTokens: 0 },
        rating: user.rating,
        totalReviews: user.totalReviews,
        joinedDate: user.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.becomeHost = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.userType === 'owner') {
      return res.status(400).json({
        success: false,
        message: 'You are already a host'
      });
    }

    user.userType = 'owner';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'You are now a host',
      user: {
        id: user._id,
        userType: user.userType,
        fullName: user.fullName
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};