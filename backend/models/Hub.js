const mongoose = require('mongoose');

const PINCODE_REGEX = /^\d{6}$/;

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
      minlength: [2, 'Hub name must be at least 2 characters'],
      maxlength: [100, 'Hub name cannot exceed 100 characters'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      minlength: [2, 'City must be at least 2 characters'],
      maxlength: [60, 'City cannot exceed 60 characters'],
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [PINCODE_REGEX, 'Pincode must be a valid 6-digit postal code'],
    },
    isOperational: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'Hub',
  }
);

hubSchema.index({ city: 1, isOperational: 1 });
hubSchema.index({ name: 1, city: 1 }, { unique: true });

hubSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Hub', hubSchema, 'Hub');
