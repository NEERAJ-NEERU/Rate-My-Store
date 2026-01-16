import { body, param, query, validationResult } from 'express-validator';

// Validation error handler middleware
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Auth Validators
export const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters')
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .notEmpty()
    .withMessage('Email is required'),
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be between 8 and 16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*]/)
    .withMessage('Password must contain at least one special character (!@#$%^&*)')
    .notEmpty()
    .withMessage('Password is required'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address must not exceed 400 characters'),
  body('role')
    .optional()
    .isIn(['user', 'owner'])
    .withMessage('Role must be either "user" or "owner"'),
  handleValidationErrors
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .notEmpty()
    .withMessage('Email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

export const validateUpdatePassword = [
  body('userId')
    .isInt()
    .withMessage('Invalid user ID'),
  body('oldPassword')
    .notEmpty()
    .withMessage('Old password is required'),
  body('newPassword')
    .isLength({ min: 8, max: 16 })
    .withMessage('New password must be between 8 and 16 characters')
    .matches(/[A-Z]/)
    .withMessage('New password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*]/)
    .withMessage('New password must contain at least one special character (!@#$%^&*)')
    .notEmpty()
    .withMessage('New password is required'),
  handleValidationErrors
];

// Store Validators
export const validateStoreCreation = [
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Store name must be between 20 and 60 characters')
    .notEmpty()
    .withMessage('Store name is required'),
  body('email')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail()
    .notEmpty()
    .withMessage('Store email is required'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address must not exceed 400 characters'),
  handleValidationErrors
];

export const validateStoreUpdate = [
  param('id')
    .isInt()
    .withMessage('Invalid store ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Store name must be between 20 and 60 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address must not exceed 400 characters'),
  handleValidationErrors
];

// Rating Validators
export const validateRatingCreation = [
  body('storeId')
    .isInt()
    .withMessage('Invalid store ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim(),
  handleValidationErrors
];

export const validateRatingUpdate = [
  param('storeId')
    .isInt()
    .withMessage('Invalid store ID'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim(),
  handleValidationErrors
];

// Query Validators
export const validatePaginationQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sort')
    .optional()
    .matches(/^[a-zA-Z_]+:(asc|desc)$/)
    .withMessage('Sort must be in format "field:asc" or "field:desc"'),
  handleValidationErrors
];

export const validateUserFilters = [
  query('name')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Name filter is too long'),
  query('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email filter'),
  query('role')
    .optional()
    .isIn(['admin', 'user', 'owner'])
    .withMessage('Invalid role filter'),
  handleValidationErrors
];

export const validateStoreFilters = [
  query('name')
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Name filter is too long'),
  query('address')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address filter is too long'),
  handleValidationErrors
];
