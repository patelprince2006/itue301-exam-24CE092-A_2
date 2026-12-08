const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const {
  getCached,
  setCached,
  recordHit,
  recordMiss,
  invalidateHubCache,
  getCacheStats,
} = require('../services/cacheService');
const { eventBus } = require('../services/backgroundService');

const getHubs = async (req, res, next) => {
  const start = process.hrtime.bigint();
  try {
    const onlyOperational = req.query.operational === 'true';
    const cacheKey = onlyOperational ? 'hubs:operational' : 'hubs:all';

    const cachedHubs = getCached(cacheKey);
    if (cachedHubs) {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      recordHit(durationMs);
      res.set('X-Cache', 'HIT');
      res.set('X-Response-Time', `${durationMs.toFixed(3)}ms`);
      return res.status(200).json({
        success: true,
        cached: true,
        responseTimeMs: Number(durationMs.toFixed(3)),
        count: cachedHubs.length,
        hubs: cachedHubs,
      });
    }

    const filter = onlyOperational ? { isOperational: true } : {};
    const hubs = await Hub.find(filter)
      .select('name city pincode isOperational')
      .sort({ city: 1, name: 1 })
      .lean();

    setCached(cacheKey, hubs);
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    recordMiss(durationMs);
    res.set('X-Cache', 'MISS');
    res.set('X-Response-Time', `${durationMs.toFixed(3)}ms`);

    return res.status(200).json({
      success: true,
      cached: false,
      responseTimeMs: Number(durationMs.toFixed(3)),
      count: hubs.length,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

const getHubById = async (req, res, next) => {
  const start = process.hrtime.bigint();
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hub ID.',
      });
    }

    const cacheKey = `hub:${id}`;
    const cachedHub = getCached(cacheKey);
    if (cachedHub) {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      recordHit(durationMs);
      res.set('X-Cache', 'HIT');
      res.set('X-Response-Time', `${durationMs.toFixed(3)}ms`);
      return res.status(200).json({
        success: true,
        cached: true,
        responseTimeMs: Number(durationMs.toFixed(3)),
        hub: cachedHub,
      });
    }

    const hub = await Hub.findById(id).select('name city pincode isOperational').lean();
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    setCached(cacheKey, hub);
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    recordMiss(durationMs);
    res.set('X-Cache', 'MISS');
    res.set('X-Response-Time', `${durationMs.toFixed(3)}ms`);

    return res.status(200).json({
      success: true,
      cached: false,
      responseTimeMs: Number(durationMs.toFixed(3)),
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

const createHub = async (req, res, next) => {
  try {
    const { name, city, pincode, isOperational } = req.body;
    if (!name || !city || !pincode) {
      return res.status(400).json({
        success: false,
        message: 'Hub name, city, and pincode are required.',
      });
    }

    const hub = await Hub.create({
      name,
      city,
      pincode,
      isOperational: typeof isOperational === 'boolean' ? isOperational : true,
    });

    invalidateHubCache();
    eventBus.emit('hub:mutated', {
      action: 'created',
      hubName: hub.name,
      city: hub.city,
      pincode: hub.pincode,
      adminEmail: req.user?.id,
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
    eventBus.emit('hub:mutated', {
      action: 'updated',
      hubName: hub.name,
      city: hub.city,
      pincode: hub.pincode,
      adminEmail: req.user?.id,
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
        message: 'Invalid hub ID.',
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
    eventBus.emit('hub:mutated', {
      action: hub.isOperational ? 'activated' : 'deactivated',
      hubName: hub.name,
      city: hub.city,
      pincode: hub.pincode,
      adminEmail: req.user?.id,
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
    eventBus.emit('hub:mutated', {
      action: 'deleted',
      hubName: hub.name,
      city: hub.city,
      pincode: hub.pincode,
      adminEmail: req.user?.id,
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
