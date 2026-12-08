const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const { getCacheStats } = require('../services/cacheService');
const { getRecentActivities } = require('../services/backgroundService');
const { REGEX, MESSAGES } = require('../utils/validators');

const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      userRoleCounts,
      totalHubs,
      activeHubs,
      parcelStatusCounts,
      revenueBreakdown,
      recentBookings,
    ] = await Promise.all([
      Customer.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Hub.countDocuments(),
      Hub.countDocuments({ isOperational: true }),
      Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Parcel.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        {
          $group: {
            _id: '$serviceType',
            revenue: { $sum: '$charge' },
            count: { $sum: 1 },
          },
        },
      ]),
      Parcel.find()
        .populate('customerId', 'name email')
        .populate('originHubId', 'name city')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    const roles = { customer: 0, agent: 0, admin: 0 };
    userRoleCounts.forEach((item) => {
      roles[item._id] = item.count;
    });

    const statuses = {
      booked: 0,
      'in-transit': 0,
      'out-for-delivery': 0,
      delivered: 0,
      cancelled: 0,
    };
    parcelStatusCounts.forEach((item) => {
      statuses[item._id] = item.count;
    });

    const totalParcels = Object.values(statuses).reduce((sum, n) => sum + n, 0);
    let standardRevenue = 0;
    let expressRevenue = 0;
    revenueBreakdown.forEach((item) => {
      if (item._id === 'standard') standardRevenue = item.revenue;
      if (item._id === 'express') expressRevenue = item.revenue;
    });

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: roles.customer + roles.agent + roles.admin,
        totalCustomers: roles.customer,
        totalAgents: roles.agent,
        totalAdmins: roles.admin,
        totalHubs,
        activeHubs,
        totalParcels,
        deliveredParcels: statuses.delivered,
        statusBreakdown: statuses,
        totalRevenue: standardRevenue + expressRevenue,
        standardRevenue,
        expressRevenue,
      },
      recentBookings,
      cacheStats: getCacheStats(),
      recentActivity: getRecentActivities(20),
    });
  } catch (err) {
    return next(err);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.role && ['customer', 'agent', 'admin'].includes(req.query.role)) {
      filter.role = req.query.role;
    }

    const users = await Customer.find(filter).select('-password').sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (err) {
    return next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, phone, password, and role are required.',
      });
    }

    if (!['customer', 'agent', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be customer, agent, or admin.',
      });
    }

    if (!REGEX.PASSWORD.test(password)) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.PASSWORD,
      });
    }

    const existing = await Customer.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered',
      });
    }

    const user = await Customer.create({ name, email, phone, password, role });
    return res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { name, phone, role } = req.body;
    if (req.params.id === req.user.id.toString() && role && role !== req.user.role) {
      return res.status(400).json({
        success: false,
        message: 'You cannot change your own admin role.',
      });
    }

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (role !== undefined) updates.role = role;

    const user = await Customer.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own active account.',
      });
    }

    const parcelCount = await Parcel.countDocuments({ customerId: req.params.id });
    if (parcelCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete user with ${parcelCount} parcel booking(s) in history.`,
      });
    }

    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User account removed.',
    });
  } catch (err) {
    return next(err);
  }
};

const getAllParcels = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const parcels = await Parcel.find(filter)
      .populate('customerId', 'name email phone')
      .populate('originHubId', 'name city pincode isOperational')
      .populate('lastUpdatedBy', 'name role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllParcels,
};
