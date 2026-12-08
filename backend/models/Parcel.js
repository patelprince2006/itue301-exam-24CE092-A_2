const mongoose = require('mongoose');
const { REGEX, MESSAGES } = require('../utils/validators');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
    },
    note: {
      type: String,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: [true, 'trackingId is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [REGEX.TRACKING_ID, MESSAGES.TRACKING_ID],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'customerId is required'],
      index: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: [true, 'originHubId is required'],
      index: true,
    },
    destinationCity: {
      type: String,
      required: [true, 'destinationCity is required'],
      trim: true,
      match: [REGEX.CITY, MESSAGES.CITY],
    },
    weightKg: {
      type: Number,
      required: [true, 'weightKg is required'],
      min: [0.1, 'weightKg must be at least 0.1'],
      max: [30, 'weightKg cannot exceed 30'],
    },
    serviceType: {
      type: String,
      enum: {
        values: ['standard', 'express'],
        message: 'serviceType must be standard or express',
      },
      default: 'standard',
    },
    charge: {
      type: Number,
      required: [true, 'charge is required'],
      min: [0, 'charge cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'],
        message: 'Invalid parcel status',
      },
      default: 'booked',
      index: true,
    },
    lastUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'Parcel',
  }
);

// Mandatory compound index to optimize customer parcel history queries
parcelSchema.index({ customerId: 1, createdAt: -1 });
parcelSchema.index({ status: 1, createdAt: -1 });

parcelSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Parcel', parcelSchema, 'Parcel');
