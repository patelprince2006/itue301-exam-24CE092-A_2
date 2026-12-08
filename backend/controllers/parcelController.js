const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const { calculateCharge } = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');
const { pushActivity } = require('../services/backgroundService');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const findParcelByIdentifier = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier)) {
    const byId = await Parcel.findById(identifier);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: String(identifier).trim().toUpperCase() });
};

const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg } = req.body;
    const serviceType = req.body.serviceType || 'standard';
    const numericWeight = Number(weightKg);

    const originHub = await Hub.findById(originHubId);
    if (!originHub || !originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is invalid or currently inactive.',
      });
    }

    // Server-side charge calculation (ignores any client-supplied charge)
    const computedCharge = calculateCharge(numericWeight, serviceType);

    let parcel = null;
    let lastError = null;

    for (let attempt = 0; attempt < 5; attempt += 1) {
      let trackingId = generateTrackingId();
      // eslint-disable-next-line no-await-in-loop
      while (await Parcel.exists({ trackingId })) {
        trackingId = generateTrackingId();
      }

      try {
        // eslint-disable-next-line no-await-in-loop
        parcel = await Parcel.create({
          trackingId,
          customerId: req.user.id,
          originHubId: originHub._id,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
          charge: computedCharge,
          status: 'booked',
          lastUpdatedBy: req.user.id,
          statusHistory: [
            {
              status: 'booked',
              updatedBy: req.user.id,
              note: `Booked at ${originHub.name} (${originHub.city})`,
            },
          ],
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern?.trackingId) {
          lastError = err;
          // Retry with a newly generated trackingId on collision
        } else {
          throw err;
        }
      }
    }

    if (!parcel) {
      throw lastError || new Error('Failed to generate unique tracking ID');
    }

    await parcel.populate('originHubId', 'name city');

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Non-blocking EventEmitter dispatch (do not await before sending HTTP 201)
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || 'unknown@swiftparcel.dev',
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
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
      parcel.customerId.toString() !== req.user.id.toString()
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
      parcel.customerId.toString() !== req.user.id.toString()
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

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: 'booked' },
      {
        $set: {
          status: 'cancelled',
          lastUpdatedBy: req.user.id,
        },
        $push: {
          statusHistory: {
            status: 'cancelled',
            updatedBy: req.user.id,
            note: `Cancelled by ${req.user.role}`,
          },
        },
      },
      { returnDocument: 'after' }
    ).populate('originHubId', 'name city');

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Parcel status changed concurrently and can no longer be cancelled.',
      });
    }

    pushActivity({
      type: 'parcel_cancelled',
      title: `Parcel ${updated.trackingId} cancelled`,
      detail: `Booking cancelled by ${req.user.role}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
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
        message: 'Target status is required.',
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

    const currentIndex = FLOW.indexOf(parcel.status);
    const newIndex = FLOW.indexOf(newStatus);

    if (currentIndex === -1) {
      return res.status(400).json({
        success: false,
        message: `Parcel is currently '${parcel.status}' and cannot be updated further.`,
      });
    }

    if (newIndex === -1 || newIndex !== currentIndex + 1) {
      const nextAllowed = FLOW[currentIndex + 1];
      return res.status(400).json({
        success: false,
        message: nextAllowed
          ? `Invalid status transition from '${parcel.status}' to '${newStatus}'. Next allowed status is '${nextAllowed}'.`
          : `Parcel is already '${parcel.status}' and cannot be updated further.`,
      });
    }

    const previousStatus = parcel.status;

    // Atomic conditional update prevents concurrent overwrites
    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: previousStatus },
      {
        $set: {
          status: newStatus,
          lastUpdatedBy: req.user.id,
        },
        $push: {
          statusHistory: {
            status: newStatus,
            updatedBy: req.user.id,
            note: note || `Status updated to ${newStatus} by agent`,
          },
        },
      },
      { returnDocument: 'after' }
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

    pushActivity({
      type: 'status_updated',
      title: `Parcel ${updated.trackingId} marked ${newStatus}`,
      detail: `Transitioned from ${previousStatus} to ${newStatus} by ${updated.lastUpdatedBy?.name || 'Agent'}`,
    });

    return res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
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
