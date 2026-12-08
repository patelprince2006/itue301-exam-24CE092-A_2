const crypto = require('crypto');

/**
 * Generates a unique, human-readable tracking ID: SP-YYYYMMDD-XXXXXX
 */
const generateTrackingId = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SP-${datePart}-${randomPart}`;
};

module.exports = generateTrackingId;
