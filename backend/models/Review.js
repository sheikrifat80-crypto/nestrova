const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      overall: {
        type: Number,
        required: true,
        min: 1,
        max: 5
      },
      cleanliness: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      communication: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      accuracy: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      location: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      },
      value: {
        type: Number,
        min: 1,
        max: 5,
        required: true
      }
    },
    title: {
      type: String,
      required: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    comment: {
      type: String,
      required: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    highlights: [String],
    issues: [String],
    wouldRecommend: {
      type: Boolean,
      default: true
    },
    verified: {
      type: Boolean,
      default: true
    },
    helpful: {
      type: Number,
      default: 0,
      min: 0
    },
    unhelpful: {
      type: Number,
      default: 0,
      min: 0
    },
    response: {
      content: String,
      respondedAt: Date,
      respondedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public'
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

reviewSchema.index({ property: 1 });
reviewSchema.index({ reviewer: 1 });
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ booking: 1 });
reviewSchema.index({ 'rating.overall': 1 });

reviewSchema.virtual('averageRating').get(function () {
  const ratings = [
    this.rating.cleanliness,
    this.rating.communication,
    this.rating.accuracy,
    this.rating.location,
    this.rating.value
  ];
  return (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);
});

module.exports = mongoose.model('Review', reviewSchema);