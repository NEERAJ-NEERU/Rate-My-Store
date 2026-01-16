import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import { authAPI, healthCheck } from "../../services/api.js";
import { loginSchema } from "../../schemas/validationSchemas.js";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [backendStatus, setBackendStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  // Check backend health on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        await healthCheck();
        setBackendStatus("connected");
      } catch (error) {
        setBackendStatus("disconnected");
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 3000);
    return () => clearInterval(interval);
  }, []);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const response = await authAPI.login(values.email, values.password);
        
        // Store auth data in context
        login({
          token: response.data.token,
          user: response.data.user,
        });

        toast.success("Login successful!");
        
        // Redirect based on role
        setTimeout(() => {
          navigate(`/${response.data.user.role}`);
        }, 500);
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Login failed. Please try again.";
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">RateMyStore</h2>
        <p className="login-subtitle">Sign in to your account</p>

        {/* Backend Status */}
        <div className={`backend-status ${backendStatus}`}>
          <span className="status-indicator"></span>
          {backendStatus === "connected" ? (
            <span>Backend Connected</span>
          ) : (
            <span>Checking backend...</span>
          )}
        </div>

        <form onSubmit={formik.handleSubmit} className="login-form">
          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              className={`form-input ${
                formik.touched.email && formik.errors.email ? "error" : ""
              }`}
              {...formik.getFieldProps("email")}
              disabled={loading}
            />
            {formik.touched.email && formik.errors.email && (
              <span className="error-message">{formik.errors.email}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              className={`form-input ${
                formik.touched.password && formik.errors.password ? "error" : ""
              }`}
              {...formik.getFieldProps("password")}
              disabled={loading}
            />
            {formik.touched.password && formik.errors.password && (
              <span className="error-message">{formik.errors.password}</span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="login-btn"
            disabled={loading || !formik.isValid}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Test Credentials */}
        <div className="test-credentials">
          <h4>Test Credentials:</h4>
          <div className="credential-item">
            <span className="role">Admin</span>
            <code>admin@ratemystore.com / test123</code>
          </div>
          <div className="credential-item">
            <span className="role">Owner</span>
            <code>john@example.com / test123</code>
          </div>
          <div className="credential-item">
            <span className="role">User</span>
            <code>mike@example.com / test123</code>
          </div>
        </div>

        {/* Signup Link */}
        <div className="signup-link">
          Don't have an account?{" "}
          <a href="/signup" className="link">
            Sign up here
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
