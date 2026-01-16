import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import { toast } from 'react-toastify';
import Header from '../../components/Header/Header.jsx';
import { authAPI } from '../../services/api.js';
import { updatePasswordSchema } from '../../schemas/validationSchemas.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { getPasswordErrors } from '../../utils/validators.js';
import "./UpdatePassword.css";

/**
 * UpdatePassword Component
 * Allows users to change their password with validation
 */
const UpdatePassword = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validationSchema: updatePasswordSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        await authAPI.updatePassword(
          user.id,
          values.oldPassword,
          values.newPassword
        );

        toast.success('Password updated successfully!');
        setTimeout(() => {
          navigate(`/${user.role}`);
        }, 1500);
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          'Failed to update password';
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
  });

  const newPasswordErrors = getPasswordErrors(formik.values.newPassword);

  return (
    <>
      <Header title="Update Password" />
      
      <div className="update-password-container">
        <div className="update-password-card">
          <h2 className="update-title">Update Your Password</h2>
          <p className="update-subtitle">
            Please enter your current password and choose a new one
          </p>

          <form onSubmit={formik.handleSubmit} className="update-form">
            {/* Current Password */}
            <div className="form-group">
              <label htmlFor="oldPassword">Current Password</label>
              <input
                id="oldPassword"
                type="password"
                placeholder="Enter your current password"
                className={`form-input ${
                  formik.touched.oldPassword && formik.errors.oldPassword ? 'error' : ''
                }`}
                {...formik.getFieldProps('oldPassword')}
                disabled={loading}
              />
              {formik.touched.oldPassword && formik.errors.oldPassword && (
                <span className="error-message">{formik.errors.oldPassword}</span>
              )}
            </div>

            {/* New Password */}
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                placeholder="Enter your new password"
                className={`form-input ${
                  formik.touched.newPassword && formik.errors.newPassword ? 'error' : ''
                }`}
                {...formik.getFieldProps('newPassword')}
                disabled={loading}
              />
              {formik.touched.newPassword && (
                <>
                  {newPasswordErrors.length > 0 && (
                    <div className="password-requirements">
                      {newPasswordErrors.map((error, idx) => (
                        <span key={idx} className="requirement-error">
                          {error}
                        </span>
                      ))}
                    </div>
                  )}
                  {formik.errors.newPassword && (
                    <span className="error-message">{formik.errors.newPassword}</span>
                  )}
                </>
              )}
              <div className="password-hints">
                <p className="hint-title">Password Requirements:</p>
                <ul className="hints-list">
                  <li>8-16 characters</li>
                  <li>At least one uppercase letter (A-Z)</li>
                  <li>At least one special character (!@#$%^&*-)</li>
                </ul>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="Confirm your new password"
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

            {/* Buttons */}
            <div className="form-actions">
              <button
                type="submit"
                className="update-btn"
                disabled={loading || !formik.isValid}
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => navigate(`/${user.role}`)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default UpdatePassword;



