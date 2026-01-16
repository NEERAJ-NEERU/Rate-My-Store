import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import { authAPI } from '../../services/api.js';
import { signupSchema } from '../../schemas/validationSchemas.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { getPasswordErrors, getNameErrors } from '../../utils/validators.js';
import "./Signup.css";

/**
 * Signup Component
 * Allows new users to register with comprehensive form validation
 */
const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      name: '',
      email: '',
      address: '',
      password: '',
      confirmPassword: '',
      role: 'user',
    },
    validationSchema: signupSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const response = await authAPI.signup({
          name: values.name,
          email: values.email,
          address: values.address,
          password: values.password,
          role: values.role,
        });

        // Auto-login after signup
        login({
          token: response.data.token,
          user: response.data.user,
        });

        toast.success('Account created successfully!');
        setTimeout(() => {
          navigate(`/${response.data.user.role}`);
        }, 1000);
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          'Signup failed. Please try again.';
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
  });

  const passwordErrors = getPasswordErrors(formik.values.password);
  const nameErrors = getNameErrors(formik.values.name);

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2 className="signup-title">Create Account</h2>
        <p className="signup-subtitle">Join RateMyStore today</p>

        <form onSubmit={formik.handleSubmit} className="signup-form">
          {/* Name Field */}
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              placeholder="Enter your full name (20-60 characters)"
              className={`form-input ${
                formik.touched.name && formik.errors.name ? 'error' : ''
              }`}
              {...formik.getFieldProps('name')}
              disabled={loading}
            />
            <div className="field-hint">
              {formik.values.name.length > 0 && (
                <span className={nameErrors.length === 0 ? 'valid' : 'invalid'}>
                  {formik.values.name.length}/60 characters
                </span>
              )}
            </div>
            {formik.touched.name && (
              <>
                {nameErrors.length > 0 && (
                  <div className="validation-errors">
                    {nameErrors.map((error, idx) => (
                      <span key={idx} className="error-message">{error}</span>
                    ))}
                  </div>
                )}
                {formik.errors.name && !nameErrors.includes(formik.errors.name) && (
                  <span className="error-message">{formik.errors.name}</span>
                )}
              </>
            )}
          </div>

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className={`form-input ${
                formik.touched.email && formik.errors.email ? 'error' : ''
              }`}
              {...formik.getFieldProps('email')}
              disabled={loading}
            />
            {formik.touched.email && formik.errors.email && (
              <span className="error-message">{formik.errors.email}</span>
            )}
          </div>

          {/* Address Field */}
          <div className="form-group">
            <label htmlFor="address">Address</label>
            <textarea
              id="address"
              placeholder="Enter your address (max 400 characters)"
              className={`form-input textarea ${
                formik.touched.address && formik.errors.address ? 'error' : ''
              }`}
              rows={3}
              {...formik.getFieldProps('address')}
              disabled={loading}
            />
            <div className="field-hint">
              {formik.values.address.length > 0 && (
                <span className={formik.values.address.length > 400 ? 'invalid' : 'valid'}>
                  {formik.values.address.length}/400 characters
                </span>
              )}
            </div>
            {formik.touched.address && formik.errors.address && (
              <span className="error-message">{formik.errors.address}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Create a strong password"
              className={`form-input ${
                formik.touched.password && (formik.errors.password || passwordErrors.length > 0) ? 'error' : ''
              }`}
              {...formik.getFieldProps('password')}
              disabled={loading}
            />
            {formik.touched.password && (
              <>
                {passwordErrors.length > 0 && (
                  <div className="password-requirements">
                    {passwordErrors.map((error, idx) => (
                      <span key={idx} className="requirement-error">
                        {error}
                      </span>
                    ))}
                  </div>
                )}
                {formik.errors.password && !passwordErrors.includes(formik.errors.password) && (
                  <span className="error-message">{formik.errors.password}</span>
                )}
              </>
            )}
            {!formik.touched.password && (
              <div className="password-hints">
                <p className="hint-title">Password must have:</p>
                <ul className="hints-list">
                  <li>8-16 characters</li>
                  <li>At least one uppercase letter (A-Z)</li>
                  <li>At least one special character (!@#$%^&*-)</li>
                </ul>
              </div>
            )}
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              className={`form-input ${
                formik.touched.confirmPassword && formik.errors.confirmPassword ? 'error' : ''
              }`}
              {...formik.getFieldProps('confirmPassword')}
              disabled={loading}
            />
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <span className="error-message">{formik.errors.confirmPassword}</span>
            )}
          </div>

          {/* Role Selection */}
          <div className="form-group">
            <label htmlFor="role">Account Type</label>
            <select
              id="role"
              className={`form-input ${
                formik.touched.role && formik.errors.role ? 'error' : ''
              }`}
              {...formik.getFieldProps('role')}
              disabled={loading}
            >
              <option value="">Select a role...</option>
              <option value="user">Regular User (Browse & Rate Stores)</option>
              <option value="owner">Store Owner (Manage Your Store)</option>
            </select>
            {formik.touched.role && formik.errors.role && (
              <span className="error-message">{formik.errors.role}</span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="signup-btn"
            disabled={loading || !formik.isValid}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <div className="login-link">
          Already have an account?{' '}
          <a href="/" className="link">
            Sign in here
          </a>
        </div>
      </div>
    </div>
  );
};

export default Signup;

