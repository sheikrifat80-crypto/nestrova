const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

exports.createBooking = async (req, res) => {
  try {
    const {
      propertyId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      renterNotes,
      specialRequests,
      paymentMethod
    } = req.body;

    if (!propertyId || !checkInDate || !checkOutDate || !numberOfGuests || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const property = await Property.findById(propertyId).populate('owner');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (!property.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Property is not available for booking'
      });
    }

    if (numberOfGuests > property.maxGuests) {
      return res.status(400).json({
        success: false,
        message: `Maximum guests allowed: ${property.maxGuests}`
      });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    if (checkIn >= checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    const nightsDiff = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    if (nightsDiff < property.minimumStay) {
      return res.status(400).json({
        success: false,
        message: `Minimum stay is ${property.minimumStay} nights`
      });
    }

    const conflictingBookings = await Booking.findOne({
      property: propertyId,
      status: { $in: ['confirmed', 'completed'] },
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn }
    });

    if (conflictingBookings) {
      return res.status(400).json({
        success: false,
        message: 'Property is already booked for selected dates'
      });
    }

    const basePrice = nightsDiff * property.pricePerDay;
    const cleaningFee = basePrice * 0.05;
    const serviceFee = basePrice * 0.1;
    const totalPrice = basePrice + cleaningFee + serviceFee;
    const tokensCost = nightsDiff * property.tokenCost;

    const renter = await User.findById(req.user.id);

    if (paymentMethod === 'tokens' || paymentMethod === 'hybrid') {
      if (renter.tokens < tokensCost) {
        return res.status(400).json({
          success: false,
          message: `Insufficient tokens. You need ${tokensCost} tokens but have ${renter.tokens}`
        });
      }
    }

    const booking = await Booking.create({
      property: propertyId,
      renter: req.user.id,
      owner: property.owner._id,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      numberOfNights: nightsDiff,
      basePrice,
      cleaningFee,
      serviceFee,
      totalPrice,
      tokensCost,
      paymentMethod,
      renterNotes: renterNotes || '',
      specialRequests: specialRequests || [],
      status: property.instantBooking ? 'confirmed' : 'pending'
    });

    if (paymentMethod === 'tokens' || paymentMethod === 'hybrid') {
      renter.tokens -= tokensCost;
      await renter.save();

      await Transaction.create({
        user: req.user.id,
        type: 'booking',
        amount: 0,
        tokens: -tokensCost,
        status: 'completed',
        description: `Booking for ${property.title}`,
        relatedBooking: booking._id,
        paymentMethod: 'tokens'
      });
    }

    const populatedBooking = await booking
      .populate('property')
      .populate('renter', 'fullName profileImage')
      .populate('owner', 'fullName profileImage email phone');

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: populatedBooking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate('property')
      .populate('renter', 'fullName profileImage email phone')
      .populate('owner', 'fullName profileImage email phone')
      .populate('review');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const isAuthorized =
      booking.renter._id.toString() === req.user.id.toString() ||
      booking.owner._id.toString() === req.user.id.toString() ||
      req.user.userType === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking'
      });
    }

    return res.status(200).json({
      success: true,
      booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getRenterBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const filter = { renter: req.user.id };

    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(filter)
      .populate('property', 'title images pricePerDay')
      .populate('owner', 'fullName profileImage')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);

    return res.status(200).json({
      success: true,
      bookings,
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

exports.getOwnerBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const filter = { owner: req.user.id };

    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(filter)
      .populate('property', 'title images')
      .populate('renter', 'fullName profileImage')
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);

    return res.status(200).json({
      success: true,
      bookings,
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

exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;

    const booking = await Booking.findById(id).populate('property').populate('renter');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.renter._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking'
      });
    }

    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel a ${booking.status} booking`
      });
    }

    const checkInDate = new Date(booking.checkInDate);
    const daysUntilCheckin = Math.ceil((checkInDate - new Date()) / (1000 * 60 * 60 * 24));

    let refundAmount = 0;
    const property = booking.property;

    if (property.cancellationPolicy === 'flexible') {
      refundAmount = booking.totalPrice;
    } else if (property.cancellationPolicy === 'moderate') {
      if (daysUntilCheckin >= 7) {
        refundAmount = booking.totalPrice * 0.75;
      } else if (daysUntilCheckin >= 3) {
        refundAmount = booking.totalPrice * 0.5;
      }
    } else if (property.cancellationPolicy === 'strict') {
      if (daysUntilCheckin >= 30) {
        refundAmount = booking.totalPrice * 0.5;
      }
    }

    booking.status = 'cancelled';
    booking.cancellationReason = cancellationReason || '';
    booking.cancellationDate = new Date();
    await booking.save();

    const renter = booking.renter;
    const tokensRefund = Math.ceil((refundAmount / booking.totalPrice) * booking.tokensCost);

    if (tokensRefund > 0) {
      renter.tokens += tokensRefund;
      await renter.save();

      await Transaction.create({
        user: renter._id,
        type: 'refund',
        amount: refundAmount,
        tokens: tokensRefund,
        status: 'completed',
        description: `Refund for cancelled booking: ${property.title}`,
        relatedBooking: booking._id,
        paymentMethod: 'tokens'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      refundAmount,
      tokensRefunded: tokensRefund
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.confirmBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate('owner');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    if (booking.owner._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to confirm this booking'
      });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Cannot confirm a ${booking.status} booking`
      });
    }

    booking.status = 'confirmed';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking confirmed successfully',
      booking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};