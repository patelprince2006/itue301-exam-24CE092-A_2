export const REGEX = {
  NAME: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,
  EMAIL: /^(?!.*\.\.)[a-zA-Z0-9][a-zA-Z0-9._%+-]{0,63}@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,64}$/,
  PHONE: /^(?:(?:\+91[\s-]?)?[6-9]\d{9}|\+[1-9]\d{0,2}[\s-]?\d{7,12})$/,
  HUB_NAME: /^[A-Za-z0-9][A-Za-z0-9\s&.,'-]{1,99}$/,
  CITY: /^[A-Za-z][A-Za-z\s.'-]{1,79}$/,
  PINCODE: /^[1-9][0-9]{5}$/,
  TRACKING_ID: /^S(?:W)?P[A-Z0-9-]{6,24}$/,
};

export const VALIDATION_MESSAGES = {
  NAME: 'Name must be 2–80 characters using letters, spaces, dots, hyphens, or apostrophes.',
  EMAIL: 'Please enter a valid email address.',
  PASSWORD:
    'Password must be 8–64 characters with uppercase, lowercase, a number, and a special character.',
  PHONE: 'Enter a valid 10-digit mobile number (e.g. 9876543210 or +91 9876543210).',
  HUB_NAME: 'Hub name must be 2–100 valid characters.',
  CITY: 'City must be 2–80 characters using only letters and standard punctuation.',
  PINCODE: 'Pincode must be a valid 6-digit Indian postal code (cannot start with 0).',
  TRACKING_ID: 'Enter a valid tracking ID starting with SP or SWP.',
};
