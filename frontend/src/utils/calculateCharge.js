export const BASE_CHARGE = 50;
export const PER_KG_CHARGE = 20;
export const EXPRESS_MULTIPLIER = 1.5;

export const calculateCharge = (weightKg, serviceType = 'standard') => {
  const weight = Number(weightKg);
  if (Number.isNaN(weight) || weight < 0.1) {
    return 0;
  }
  const base = BASE_CHARGE + PER_KG_CHARGE * weight;
  const total = serviceType === 'express' ? base * EXPRESS_MULTIPLIER : base;
  return Math.round(total);
};

export const formatINR = (amount) => {
  const value = Number(amount) || 0;
  return `₹${value.toLocaleString('en-IN')}`;
};
