const BASE_CHARGE = 50;
const PER_KG_CHARGE = 20;
const EXPRESS_MULTIPLIER = 1.5;

/**
 * Calculate courier shipping charge in INR.
 * Standard: 50 + (20 * weightKg)
 * Express: (50 + (20 * weightKg)) * 1.5
 * Final amount is rounded to the nearest rupee.
 */
const calculateCharge = (weightKg, serviceType = 'standard') => {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) {
    throw new Error('Parcel weight must be between 0.1 kg and 30 kg.');
  }
  const base = BASE_CHARGE + PER_KG_CHARGE * weight;
  const total = serviceType === 'express' ? base * EXPRESS_MULTIPLIER : base;
  return Math.round(total);
};

module.exports = {
  BASE_CHARGE,
  PER_KG_CHARGE,
  EXPRESS_MULTIPLIER,
  calculateCharge,
};
