/**
 * Generates a unique tracking ID using SP + timestamp + random digits.
 * Example: SP173365890012345
 */
const generateTrackingId = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(10 + Math.random() * 90);
  return `SP${timestamp}${randomDigits}`;
};

module.exports = generateTrackingId;
