/**
 * Validates an email address.
 * @param {string} email
 * @returns {string|null} Error message or null if valid.
 */
export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email is required.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return 'Please enter a valid email address.';
  return null;
}

/**
 * Validates a password.
 * @param {string} password
 * @param {number} minLength
 * @returns {string|null}
 */
export function validatePassword(password, minLength = 6) {
  if (!password) return 'Password is required.';
  if (password.length < minLength) return `Password must be at least ${minLength} characters.`;
  return null;
}

/**
 * Validates a required text field.
 * @param {string} value
 * @param {string} fieldName
 * @returns {string|null}
 */
export function validateRequired(value, fieldName = 'This field') {
  if (!value || (typeof value === 'string' && !value.trim())) return `${fieldName} is required.`;
  return null;
}

/**
 * Validates a full name (at least 2 characters).
 * @param {string} name
 * @returns {string|null}
 */
export function validateName(name) {
  if (!name || !name.trim()) return 'Name is required.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters.';
  return null;
}

/**
 * Validates a phone number (optional but must be valid format if provided).
 * @param {string} phone
 * @returns {string|null}
 */
export function validatePhone(phone) {
  if (!phone || !phone.trim()) return null; // phone is optional
  const re = /^[+]?[\d\s\-().]{7,20}$/;
  if (!re.test(phone.trim())) return 'Please enter a valid phone number.';
  return null;
}

/**
 * Validates a positive integer quantity.
 * @param {number|string} qty
 * @returns {string|null}
 */
export function validateQuantity(qty) {
  const n = Number(qty);
  if (!qty || isNaN(n)) return 'Quantity is required.';
  if (!Number.isInteger(n) || n < 1) return 'Quantity must be at least 1.';
  return null;
}

/**
 * Run multiple validators and return the first error.
 * @param  {...[function, ...args]} checks - Each check is [validatorFn, ...args]
 * @returns {string|null} First error or null.
 */
export function firstError(...checks) {
  for (const [fn, ...args] of checks) {
    const err = fn(...args);
    if (err) return err;
  }
  return null;
}
