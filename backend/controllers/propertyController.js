const Property = require('../models/Property');
const User = require('../models/User');
const Booking = require('../models/Booking');

exports.createProperty = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      pricePerDay,
      pricePerWeek,
      pricePerMonth,
      location,
      amenities,
      bedrooms,
      bathrooms,
      squareFeet,
      maxGuests,
      minimumStay,
      instantBooking,
      cancellationPolicy,
      tokenCost
    } = req.body;

    if (!title || !description || !category || !pricePerDay || !location || !bedrooms || !bathrooms || !maxGuests || !tokenCost) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    if (!location.coordinates || location.coordinates.length !== 2) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates format'
      });
    }

    const property = await Property.create({
      title,
      description,
      category,
      owner: req.user.id,
      pricePerDay,
      pricePerWeek: pricePerWeek || pricePerDay * 6,
      pricePerMonth: pricePerMonth || pricePerDay * 25,
      location: {
        address: location.address,
        city: location.city,
        state: location.state,
        zipCode: location.zipCode,
        country: location.country,
        coordinates: {
          type: 'Point',
          coordinates: location.coordinates
        }
      },
      amenities: amenities || [],
      bedrooms,
      bathrooms,
      squareFeet: squareFeet || 0,
      maxGuests,
      minimumStay: minimumStay || 1,
      instantBooking: instantBooking || false,
      cancellationPolicy: cancellationPolicy || 'moderate',
      tokenCost
    });

    return res.status(201).json({
      success: true,
      message: 'Property created successfully',
      property
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getProperties = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, city, minPrice, maxPrice, minRating, search } = req.query;

    const filter = { status: 'active' };

    if (category) filter.category = category;
    if (city) filter['location.city'] = city;
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = parseFloat(maxPrice);
    }
    if (minRating) filter.averageRating = { $gte: parseFloat(minRating) };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const properties = await Property.find(filter)
      .populate('owner', 'fullName profileImage rating totalReviews')
      .limit(limit)
      .skip(skip)
      .sort({ isFeatured: -1, createdAt: -1 });

    const total = await Property.countDocuments(filter);

    return res.status(200).json({
      success: true,
      properties,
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

exports.getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    const property = await Property.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('owner', 'fullName profileImage rating totalReviews bio phone')
      .populate('reviews');

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    return res.status(200).json({
      success: true,
      property
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this property'
      });
    }

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Property updated successfully',
      property: updatedProperty
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this property'
      });
    }

    await Property.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Property deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.addPropertyImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl, publicId } = req.body;

    if (!imageUrl) {
      return res.status(400).json({
        success: false,
        message: 'Image URL is required'
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to add images to this property'
      });
    }

    property.images.push({
      url: imageUrl,
      publicId: publicId || null,
      uploadedAt: new Date()
    });

    await property.save();

    return res.status(200).json({
      success: true,
      message: 'Image added successfully',
      property
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.removePropertyImage = async (req, res) => {
  try {
    const { id, imageIndex } = req.params;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to remove images from this property'
      });
    }

    if (imageIndex < 0 || imageIndex >= property.images.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image index'
      });
    }

    property.images.splice(imageIndex, 1);
    await property.save();

    return res.status(200).json({
      success: true,
      message: 'Image removed successfully',
      property
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { checkInDate, checkOutDate } = req.query;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const bookedDates = await Booking.find({
      property: id,
      status: { $in: ['confirmed', 'completed'] },
      checkInDate: { $lt: new Date(checkOutDate) },
      checkOutDate: { $gt: new Date(checkInDate) }
    });

    const isAvailable = bookedDates.length === 0;

    return res.status(200).json({
      success: true,
      available: isAvailable,
      bookedDates: bookedDates.map((b) => ({
        checkIn: b.checkInDate,
        checkOut: b.checkOutDate
      }))
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getOwnerProperties = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const filter = { owner: req.user.id };

    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const properties = await Property.find(filter)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Property.countDocuments(filter);

    return res.status(200).json({
      success: true,
      properties,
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

exports.togglePropertyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    if (property.owner.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this property'
      });
    }

    property.status = status;
    await property.save();

    return res.status(200).json({
      success: true,
      message: `Property status changed to ${status}`,
      property
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};