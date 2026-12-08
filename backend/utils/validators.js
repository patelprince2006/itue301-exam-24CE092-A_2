/**
 * Centralized, production-grade regex patterns and helpers for SwiftParcel.
 */

const REGEX = {
  // Full person name: starts with letter, 2-80 chars, allows spaces, dots, apostrophes, hyphens
  NAME: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,

  // Strict email: no consecutive dots, valid local part, domain labels, 2+ char TLD
  EMAIL: /^(?!.*\.\.)[a-zA-Z0-9][a-zA-Z0-9._%+-]{0,63}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/,

  // Strong password: 8-64 chars, >=1 lowercase, >=1 uppercase, >=1 digit, >=1 special char, no spaces
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,64}$/,

  // Indian 10-digit mobile (optional +91) or E.164 international phone
  PHONE: /^(?:(?:\+91[\s-]?)?[6-9]\d{9}|\+[1-9]\d{0,2}[\s-]?\d{7,12})$/,

  // Hub name: alphanumeric start, 2-100 chars, allows spaces and punctuation (& . , ' -)
  HUB_NAME: /^[A-Za-z0-9][A-Za-z0-9\s&.,'-]{1,99}$/,

  // City name: starts with letter, 2-80 chars, letters/spaces/.'-
  CITY: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,

  // Indian 6-digit PIN code (first digit 1-9)
  PINCODE: /^[1-9][0-9]{5}$/,

  // Tracking ID: SP + digits/alphanumeric (e.g. SP179671868148899 or legacy SP-/SWP)
  TRACKING_ID: /^S(?:W)?P[A-Z0-9-]{6,24}$/,

  // 24-character MongoDB ObjectId hex string
  OBJECT_ID: /^[a-fA-F0-9]{24}$/,
};

const MESSAGES = {
  NAME: 'Name must be 2–80 characters and contain only letters, spaces, dots, hyphens, or apostrophes.',
  EMAIL: 'Please provide a valid email address.',
  PASSWORD:
    'Password must be 8–64 characters with at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.',
  PHONE: 'Phone must be a valid 10-digit Indian mobile number (optional +91) or international E.164 number.',
  HUB_NAME: 'Hub name must be 2–100 valid characters.',
  CITY: 'City must be 2–80 characters and contain only letters, spaces, dots, hyphens, or apostrophes.',
  PINCODE: 'Pincode must be a valid 6-digit Indian postal code (cannot start with 0).',
  TRACKING_ID: 'Tracking ID must start with SP or SWP followed by 6–24 alphanumeric characters.',
  OBJECT_ID: 'Invalid resource ID.',
};

module.exports = {
  REGEX,
  MESSAGES,
};
