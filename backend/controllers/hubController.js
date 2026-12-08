const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const {
  HUBS_CACHE_KEY,
  getCached,
  setCached,
  recordHit,
  recordMiss,
  invalidateHubCache,
  getCacheStats,
} = require('../services/cacheService');
const { pushActivity } = require('../services/backgroundService');

const getHubs = async (req, res, next) => {
  const start = process.hrtime.bigint();
  try {
    const onlyOperational = req.query.operational === 'true';

    let allHubs = getCached(HUBS_CACHE_KEY);
    let isHit = true;

    if (!allHubs) {
      isHit = false;
      allHubs = await Hub.find()
        .select('name city pincode isOperational')
        .sort({ city: 1, name: 1 })
        .lean();
      setCached(HUBS_CACHE_KEY, allHubs);
    }

    const hubs = onlyOperational
      ? allHubs.filter((hub) => hub.isOperational)
      : allHubs;

    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    if (isHit) {
      recordHit(durationMs);
      res.set('X-Cache', 'HIT');
    } else {
      recordMiss(durationMs);
      res.set('X-Cache', 'MISS');
    }
    res.set('X-Response-Time', `${durationMs.toFixed(3)}ms`);

    return res.status(200).json({
      success: true,
      cached: isHit,
      responseTimeMs: Number(durationMs.toFixed(3)),
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

const getHubById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID',
      });
    }

    const hub = await Hub.findById(id).select('name city pincode isOperational').lean();
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

const createHub = async (req, res, next) => {
  try {
    const { name, city, pincode, isOperational } = req.body;
    const hub = await Hub.create({
      name,
      city,
      pincode,
      isOperational: typeof isOperational === 'boolean' ? isOperational : true,
    });

    invalidateHubCache();
    pushActivity({
      type: 'hub_updated',
      title: `Hub ${hub.name} created`,
      detail: `${hub.city} (${hub.pincode}) — hubs:all cache invalidated`,
    });

    return res.status(201).json({
      success: true,
      message: 'Hub created successfully.',
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

const updateHub = async (req, res, next) => {
  try {
    const { name, city, pincode, isOperational } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;
    if (isOperational !== undefined) updates.isOperational = Boolean(isOperational);

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    invalidateHubCache();
    pushActivity({
      type: 'hub_updated',
      title: `Hub ${hub.name} updated`,
      detail: `${hub.city} (${hub.pincode}) — hubs:all cache invalidated`,
    });

    return res.status(200).json({
      success: true,
      message: 'Hub updated successfully.',
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

const toggleHubStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID',
      });
    }

    const hub = await Hub.findById(id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    invalidateHubCache();
    pushActivity({
      type: 'hub_updated',
      title: `Hub ${hub.name} ${hub.isOperational ? 'activated' : 'deactivated'}`,
      detail: `${hub.city} (${hub.pincode}) — hubs:all cache invalidated`,
    });

    return res.status(200).json({
      success: true,
      message: 'Hub status updated successfully',
      hub: {
        _id: hub._id,
        name: hub.name,
        city: hub.city,
        pincode: hub.pincode,
        isOperational: hub.isOperational,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const deleteHub = async (req, res, next) => {
  try {
    const parcelCount = await Parcel.countDocuments({ originHubId: req.params.id });
    if (parcelCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete hub referenced by ${parcelCount} parcel(s). Deactivate it instead.`,
      });
    }

    const hub = await Hub.findByIdAndDelete(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    invalidateHubCache();
    pushActivity({
      type: 'hub_updated',
      title: `Hub ${hub.name} deleted`,
      detail: `${hub.city} (${hub.pincode}) — hubs:all cache invalidated`,
    });

    return res.status(200).json({
      success: true,
      message: 'Hub deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
};

const getHubCacheMetrics = async (_req, res) => {
  return res.status(200).json({
    success: true,
    stats: getCacheStats(),
  });
};

module.exports = {
  getHubs,
  getHubById,
  createHub,
  updateHub,
  toggleHubStatus,
  deleteHub,
  getHubCacheMetrics,
};
