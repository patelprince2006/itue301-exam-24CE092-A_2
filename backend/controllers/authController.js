const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const { REGEX, MESSAGES } = require('../utils/validators');

const signToken = (customer) => {
  const secret = process.env.JWT_SECRET || 'swiftparcel_dev_super_secret_key_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
  return jwt.sign({ id: customer._id.toString(), role: customer.role }, secret, { expiresIn });
};

const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (!REGEX.PASSWORD.test(password)) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.PASSWORD,
      });
    }

    const existingUser = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Security: public registration always assigns customer role
    const customer = await Customer.create({
      name,
      email,
      phone,
      password,
      role: 'customer',
    });

    const token = signToken(customer);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: customer.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(customer);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: customer.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user.id).select('-password');
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }
    return res.status(200).json({
      success: true,
      user: customer.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  register,
  login,
  getMe,
};
