const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const { calculateCharge } = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const { eventBus } = require('../services/backgroundService');

const ALLOWED_STATUS_TRANSITIONS = {
  booked: ['in-transit'],
  'in-transit': ['out-for-delivery'],
  'out-for-delivery': ['delivered'],
  delivered: [],
  cancelled: [],
};

const findParcelByIdentifier = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const byId = await Parcel.findById(identifier);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: String(identifier).trim().toUpperCase() });
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    if (!originHubId || !destinationCity || weightKg === undefined || !serviceType) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub, destination city, weight, and service type are required.',
      });
    }

    if (!['standard', 'express'].includes(serviceType)) {
      return res.status(400).json({
        success: false,
        message: 'Service type must be either standard or express.',
      });
    }

    const numericWeight = Number(weightKg);
    if (Number.isNaN(numericWeight) || numericWeight < 0.1) {
      return res.status(400).json({
        success: false,
        message: 'Parcel weight must be at least 0.1 kg.',
      });
    }

    const originHub = await Hub.findById(originHubId);
    if (!originHub) {
      return res.status(404).json({
        success: false,
        message: 'Selected origin hub does not exist.',
      });
    }

    if (!originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently inactive. Please select an operational hub.',
      });
    }

    // Backend independently computes charge rather than trusting client input
    const computedCharge = calculateCharge(numericWeight, serviceType);

    let trackingId = generateTrackingId();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      // eslint-disable-next-line no-await-in-loop
      const exists = await Parcel.exists({ trackingId });
      if (!exists) break;
      trackingId = generateTrackingId();
    }

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user._id,
      originHubId: originHub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge: computedCharge,
      status: 'booked',
      lastUpdatedBy: req.user._id,
      statusHistory: [
        {
          status: 'booked',
          updatedBy: req.user._id,
          note: `Booked at ${originHub.name} (${originHub.city})`,
        },
      ],
    });

    await parcel.populate('originHubId', 'name city pincode isOperational');

    // Non-blocking background event
    eventBus.emit('parcel:booked', {
      parcelId: parcel._id,
      trackingId: parcel.trackingId,
      customerEmail: req.user.email,
      destinationCity: parcel.destinationCity,
      weightKg: parcel.weightKg,
      serviceType: parcel.serviceType,
      charge: parcel.charge,
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user._id })
      .populate('originHubId', 'name city pincode isOperational')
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

const getParcelById = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdentifier(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (
      req.user.role === 'customer' &&
      parcel.customerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own parcels.',
      });
    }

    await parcel.populate('originHubId', 'name city pincode isOperational');
    await parcel.populate('customerId', 'name email phone');

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

const trackParcelByTrackingId = async (req, res, next) => {
  try {
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
    const parcel = await Parcel.findOne({ trackingId })
      .populate('originHubId', 'name city pincode')
      .select('trackingId originHubId destinationCity weightKg serviceType charge status statusHistory createdAt updatedAt');

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: `No parcel found with tracking ID ${trackingId}.`,
      });
    }

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdentifier(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (
      req.user.role === 'customer' &&
      parcel.customerId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own parcels.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel because its current status is '${parcel.status}'. Only 'booked' parcels can be cancelled.`,
      });
    }

    // Atomic conditional update to prevent race conditions
    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: 'booked' },
      {
        $set: {
          status: 'cancelled',
          lastUpdatedBy: req.user._id,
        },
        $push: {
          statusHistory: {
            status: 'cancelled',
            updatedBy: req.user._id,
            note: `Cancelled by ${req.user.name} (${req.user.role})`,
          },
        },
      },
      { new: true }
    ).populate('originHubId', 'name city pincode isOperational');

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Parcel status changed concurrently and can no longer be cancelled.',
      });
    }

    eventBus.emit('parcel:cancelled', {
      trackingId: updated.trackingId,
      cancelledBy: req.user.name,
      actorEmail: req.user.email,
    });

    return res.status(200).json({
      success: true,
      message: `Parcel ${updated.trackingId} has been cancelled.`,
      parcel: updated,
    });
  } catch (err) {
    return next(err);
  }
};

const updateParcelStatus = async (req, res, next) => {
  try {
    const { status: newStatus, expectedCurrentStatus, note } = req.body;
    if (!newStatus) {
      return res.status(400).json({
        success: false,
        message: 'New status is required.',
      });
    }

    const parcel = await findParcelByIdentifier(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (expectedCurrentStatus && parcel.status !== expectedCurrentStatus) {
      return res.status(409).json({
        success: false,
        message: `Parcel status was already updated to '${parcel.status}' by another operator. Please refresh.`,
      });
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[parcel.status] || [];
    if (!allowedNext.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message:
          allowedNext.length > 0
            ? `Invalid status transition from '${parcel.status}' to '${newStatus}'. Allowed next status: '${allowedNext.join(', ')}'.`
            : `Parcel is already '${parcel.status}' and cannot be updated further.`,
      });
    }

    const previousStatus = parcel.status;

    // Atomic state-guarded update so two agents cannot overwrite each other's updates
    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: previousStatus },
      {
        $set: {
          status: newStatus,
          lastUpdatedBy: req.user._id,
        },
        $push: {
          statusHistory: {
            status: newStatus,
            updatedBy: req.user._id,
            note: note || `Status updated to ${newStatus} by ${req.user.name}`,
          },
        },
      },
      { new: true }
    )
      .populate('customerId', 'name email phone')
      .populate('originHubId', 'name city pincode isOperational')
      .populate('lastUpdatedBy', 'name role');

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Concurrent update detected. Another agent already updated this parcel.',
      });
    }

    eventBus.emit('parcel:statusUpdated', {
      trackingId: updated.trackingId,
      previousStatus,
      newStatus,
      agentName: req.user.name,
      agentEmail: req.user.email,
    });

    return res.status(200).json({
      success: true,
      message: `Parcel ${updated.trackingId} updated to '${newStatus}'.`,
      parcel: updated,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  getParcelById,
  trackParcelByTrackingId,
  cancelParcel,
  updateParcelStatus,
};
