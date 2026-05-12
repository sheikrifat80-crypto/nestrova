const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: {
      type: String,
      unique: true,
      default: () => `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
      type: String,
      enum: ['purchase', 'booking', 'refund', 'withdrawal', 'admin-credit'],
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    tokens: {
      type: Number,
      default: 0,
      min: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'cancelled'],
      default: 'pending'
    },
    description: {
      type: String,
      required: true
    },
    relatedBooking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    paymentMethod: {
      type: String,
      enum: ['stripe', 'wallet', 'tokens'],
      required: true
    },
    stripePaymentIntentId: String,
    stripeTransferId: String,
    metadata: {
      ip: String,
      userAgent: String,
      timestamp: Date
    },
    fee: {
      type: Number,
      default: 0,
      min: 0
    },
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now
    },
    completedAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ transactionId: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);