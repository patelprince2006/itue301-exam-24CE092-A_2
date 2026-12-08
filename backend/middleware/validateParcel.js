const mongoose = require('mongoose');

const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

  if (!originHubId || typeof originHubId !== 'string' || !mongoose.Types.ObjectId.isValid(originHubId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data: a valid originHubId is required.',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data: destinationCity must not be empty.',
    });
  }

  const numericWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    !Number.isFinite(numericWeight) ||
    numericWeight < 0.1 ||
    numericWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data: weightKg must be a valid number between 0.1 and 30.',
    });
  }

  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid parcel data: serviceType must be standard or express.',
    });
  }

  return next();
};

module.exports = validateParcel;
