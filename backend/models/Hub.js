const mongoose = require('mongoose');
const { REGEX, MESSAGES } = require('../utils/validators');

const hubSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hub name is required'],
      trim: true,
      match: [REGEX.HUB_NAME, MESSAGES.HUB_NAME],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      match: [REGEX.CITY, MESSAGES.CITY],
    },
    pincode: {
      type: String,
      required: [true, 'Pincode is required'],
      trim: true,
      match: [REGEX.PINCODE, MESSAGES.PINCODE],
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
