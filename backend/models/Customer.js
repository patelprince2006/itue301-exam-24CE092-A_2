const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { REGEX, MESSAGES } = require('../utils/validators');

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      match: [REGEX.NAME, MESSAGES.NAME],
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [REGEX.EMAIL, MESSAGES.EMAIL],
    },
    password: {
      type: String,
      required: [true, 'password is required'],
      minlength: [8, 'password must be at least 8 characters'],
      select: false,
    },
    phone: {
      type: String,
      trim: true,
      match: [REGEX.PHONE, MESSAGES.PHONE],
    },
    role: {
      type: String,
      enum: {
        values: ['customer', 'agent', 'admin'],
        message: 'role must be customer, agent, or admin',
      },
      default: 'customer',
    },
  },
  {
    timestamps: true,
    collection: 'Customer',
  }
);

customerSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

customerSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

customerSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Customer', customerSchema, 'Customer');
