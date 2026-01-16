/**
 * Frontend Form Validators - Regex patterns and validation logic
 * These match backend validation rules
 */

// Email regex pattern
export const EMAIL_REGEX = /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Name regex: 20-60 chars, alphanumeric and spaces
export const NAME_REGEX = /^[a-zA-Z0-9\s]{20,60}$/;

// Address: up to 400 chars
export const ADDRESS_REGEX = /^.{0,400}$/;

// Password: 8-16 chars, at least one uppercase and one special char
export const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*-]).{8,16}$/;

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
export const validateEmail = (email) => {
  return EMAIL_REGEX.test(email);
};

/**
 * Validate name (20-60 alphanumeric chars)
 * @param {string} name - Name to validate
 * @returns {boolean} - True if valid
 */
export const validateName = (name) => {
  if (!name) return false;
  return name.length >= 20 && name.length <= 60 && /^[a-zA-Z0-9\s]+$/.test(name);
};

/**
 * Validate address (up to 400 chars)
 * @param {string} address - Address to validate
 * @returns {boolean} - True if valid
 */
export const validateAddress = (address) => {
  if (!address) return false;
  return address.length <= 400;
};

/**
 * Validate password
 * Requirements: 8-16 chars, at least 1 uppercase, at least 1 special char (!@#$%^&*-)
 * @param {string} password - Password to validate
 * @returns {boolean} - True if valid
 */
export const validatePassword = (password) => {
  if (!password) return false;
  if (password.length < 8 || password.length > 16) return false;
  if (!/[A-Z]/.test(password)) return false;
  if (!/[!@#$%^&*-]/.test(password)) return false;
  return true;
};

/**
 * Get password validation errors for display
 * @param {string} password - Password to validate
 * @returns {string[]} - Array of error messages
 */
export const getPasswordErrors = (password) => {
  const errors = [];
  if (!password) return ['Password is required'];
  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (password.length > 16) errors.push('Password must not exceed 16 characters');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter');
  if (!/[!@#$%^&*-]/.test(password)) errors.push('Password must contain at least one special character (!@#$%^&*-)');
  return errors;
};

/**
 * Get name validation errors for display
 * @param {string} name - Name to validate
 * @returns {string[]} - Array of error messages
 */
export const getNameErrors = (name) => {
  const errors = [];
  if (!name) return ['Name is required'];
  if (name.length < 20) errors.push('Name must be at least 20 characters');
  if (name.length > 60) errors.push('Name must not exceed 60 characters');
  if (!/^[a-zA-Z0-9\s]+$/.test(name)) errors.push('Name can only contain letters, numbers, and spaces');
  return errors;
};

export default {
  EMAIL_REGEX,
  NAME_REGEX,
  ADDRESS_REGEX,
  PASSWORD_REGEX,
  validateEmail,
  validateName,
  validateAddress,
  validatePassword,
  getPasswordErrors,
  getNameErrors,
};
