import * as Yup from 'yup';

/**
 * Yup validation schemas for forms
 * These schemas are used with Formik for client-side validation
 */

// Login form validation
export const loginSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .required('Password is required'),
});

// Signup form validation
export const signupSchema = Yup.object().shape({
  name: Yup.string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must not exceed 60 characters')
    .matches(/^[a-zA-Z0-9\s]+$/, 'Name can only contain letters, numbers, and spaces')
    .required('Name is required'),
  email: Yup.string()
    .email('Invalid email format')
    .required('Email is required'),
  address: Yup.string()
    .max(400, 'Address must not exceed 400 characters')
    .required('Address is required'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must not exceed 16 characters')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*-]/, 'Password must contain at least one special character (!@#$%^&*-)')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password'),
  role: Yup.string()
    .oneOf(['user', 'owner'], 'Please select a valid role')
    .required('Role is required'),
});

// Update password validation
export const updatePasswordSchema = Yup.object().shape({
  oldPassword: Yup.string()
    .required('Current password is required'),
  newPassword: Yup.string()
    .min(8, 'New password must be at least 8 characters')
    .max(16, 'New password must not exceed 16 characters')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*-]/, 'Password must contain at least one special character (!@#$%^&*-)')
    .notOneOf(
      [Yup.ref('oldPassword'), null],
      'New password must be different from current password'
    )
    .required('New password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword'), null], 'Passwords must match')
    .required('Please confirm your new password'),
});

// Rating submission validation
export const ratingSchema = Yup.object().shape({
  rating: Yup.number()
    .min(1, 'Please select a rating')
    .max(5, 'Rating must be between 1 and 5')
    .required('Rating is required'),
  comment: Yup.string()
    .max(500, 'Comment must not exceed 500 characters'),
});

// Store creation/update validation
export const storeSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, 'Store name must be at least 3 characters')
    .max(100, 'Store name must not exceed 100 characters')
    .required('Store name is required'),
  address: Yup.string()
    .max(400, 'Address must not exceed 400 characters')
    .required('Address is required'),
  phone: Yup.string()
    .matches(/^[0-9\s\-\+\(\)]+$/, 'Invalid phone number format'),
  email: Yup.string()
    .email('Invalid email format'),
  description: Yup.string()
    .max(1000, 'Description must not exceed 1000 characters'),
});

export default {
  loginSchema,
  signupSchema,
  updatePasswordSchema,
  ratingSchema,
  storeSchema,
};
