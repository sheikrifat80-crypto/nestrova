const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide property title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
      type: String,
      required: [true, 'Please provide description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters']
    },
    category: {
      type: String,
      enum: ['apartment', 'house', 'villa', 'office', 'commercial', 'storage'],
      required: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    pricePerDay: {
      type: Number,
      required: [true, 'Please provide price per day'],
      min: [0, 'Price cannot be negative']
    },
    pricePerWeek: {
      type: Number,
      min: [0, 'Price cannot be negative']
    },
    pricePerMonth: {
      type: Number,
      min: [0, 'Price cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'INR', 'AUD']
    },
    location: {
      address: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      zipCode: String,
      country: {
        type: String,
        required: true
      },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
          default: 'Point'
        },
        coordinates: {
          type: [Number],
          required: true
        }
      }
    },
    amenities: [
      {
        type: String,
        enum: [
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
        ]
      }
    ],
    bedrooms: {
      type: Number,
      min: [0, 'Bedrooms cannot be negative'],
      required: true
    },
    bathrooms: {
      type: Number,
      min: [0, 'Bathrooms cannot be negative'],
      required: true
    },
    squareFeet: {
      type: Number,
      min: [0, 'Square feet cannot be negative']
    },
    images: [
      {
        url: {
          type: String,
          required: true
        },
        publicId: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    status: {
      type: String,
      enum: ['active', 'inactive', 'rented', 'maintenance'],
      default: 'active'
    },
    averageRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0
    },
    totalReviews: {
      type: Number,
      default: 0
    },
    reviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Review'
      }
    ],
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking'
      }
    ],
    tokenCost: {
      type: Number,
      required: true,
      min: [1, 'Token cost must be at least 1']
    },
    cancellationPolicy: {
      type: String,
      enum: ['flexible', 'moderate', 'strict'],
      default: 'moderate'
    },
    maxGuests: {
      type: Number,
      required: true,
      min: [1, 'Must allow at least 1 guest']
    },
    minimumStay: {
      type: Number,
      default: 1,
      min: [1, 'Minimum stay must be at least 1 day']
    },
    instantBooking: {
      type: Boolean,
      default: false
    },
    views: {
      type: Number,
      default: 0
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    featuredUntil: Date,
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

propertySchema.index({ 'location.coordinates': '2dsphere' });
propertySchema.index({ owner: 1 });
propertySchema.index({ category: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ isFeatured: 1 });

propertySchema.virtual('isAvailable').get(function () {
  return this.status === 'active';
});

module.exports = mongoose.model('Property', propertySchema);