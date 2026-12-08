const crypto = require('crypto');

/**
 * Generates a unique, human-readable tracking ID: SWPXXXXXX
 */
const generateTrackingId = () => {
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SWP${randomPart}`;
};

module.exports = generateTrackingId;
