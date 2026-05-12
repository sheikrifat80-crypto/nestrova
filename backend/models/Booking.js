const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      unique: true,
      default: () => `BK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true
    },
    renter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    checkInDate: {
      type: Date,
      required: true
    },
    checkOutDate: {
      type: Date,
      required: true
    },
    numberOfGuests: {
      type: Number,
      required: true,
      min: [1, 'At least 1 guest required']
    },
    numberOfNights: {
      type: Number,
      required: true
    },
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    cleaningFee: {
      type: Number,
      default: 0,
      min: 0
    },
    serviceFee: {
      type: Number,
      default: 0,
      min: 0
    },
    discount: {
      type: Number,
      default: 0,
      min: 0
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    tokensCost: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'wallet', 'tokens', 'hybrid'],
      required: true
    },
    paymentDetails: {
      cardLast4: String,
      transactionId: String,
      stripePaymentIntentId: String
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'disputed'],
      default: 'pending'
    },
    cancellationReason: String,
    cancellationDate: Date,
    renterNotes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    ownerNotes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters']
    },
    specialRequests: [
      {
        request: String,
        approved: Boolean
      }
    ],
    checkInTime: {
      type: String,
      default: '14:00'
    },
    checkOutTime: {
      type: String,
      default: '11:00'
    },
    amenitiesAtBookingTime: [String],
    keyPickupDetails: {
      method: {
        type: String,
        enum: ['self-checkin', 'keypad', 'pickup', 'concierge'],
        default: 'self-checkin'
      },
      instructions: String,
      code: String
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review'
    },
    isReviewed: {
      type: Boolean,
      default: false
    },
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

bookingSchema.index({ renter: 1, createdAt: -1 });
bookingSchema.index({ owner: 1, createdAt: -1 });
bookingSchema.index({ property: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ checkInDate: 1, checkOutDate: 1 });

bookingSchema.virtual('formattedDate').get(function () {
  const startDate = this.checkInDate.toLocaleDateString();
  const endDate = this.checkOutDate.toLocaleDateString();
  return `${startDate} - ${endDate}`;
});

module.exports = mongoose.model('Booking', bookingSchema);