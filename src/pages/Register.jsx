import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import "./Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  const validatePassword = (pwd) => {
    const errors = [];
    if (pwd.length < 6) errors.push("At least 6 characters");
    if (!/[A-Z]/.test(pwd)) errors.push("One uppercase letter");
    if (!/[a-z]/.test(pwd)) errors.push("One lowercase letter");
    if (!/[0-9]/.test(pwd)) errors.push("One number");
    return errors;
  };

  const getPasswordStrength = (pwd) => {
    if (pwd.length === 0) return null;
    const errors = validatePassword(pwd);
    if (errors.length > 2) return "weak";
    if (errors.length > 0) return "medium";
    return "strong";
  };

  const passwordStrength = getPasswordStrength(password);

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setValidationErrors(validatePassword(newPassword));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password || !confirmPassword) {
      setError("All fields are required");
      return;
    }

    const errors = validatePassword(password);
    if (errors.length > 0) {
      setError(`Password must have: ${errors.join(", ")}`);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      await api.post("auth/register", { email, password });
      toast.success("Account created successfully! Please login.");
      navigate("/login");
    } catch (err) {
      const errorMsg = err.response?.data?.message || "Registration failed";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🚀</div>
          <h1 className="auth-title">Get Started</h1>
          <p className="auth-subtitle">Create your account to begin tracking</p>
        </div>

        <form className="auth-form" onSubmit={handleRegister}>
          {error && (
            <div className="error-message">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <div className="form-group has-label">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="form-group has-label">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Create a password"
                value={password}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                style={{ paddingRight: '3rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {password && (
              <div className="password-strength">
                <div className={`strength-bar strength-${passwordStrength}`}>
                  <div className="strength-fill"></div>
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                  <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>
                    Password strength: <strong style={{ 
                      color: passwordStrength === 'strong' ? '#10b981' : 
                             passwordStrength === 'medium' ? '#f59e0b' : '#ef4444' 
                    }}>{passwordStrength}</strong>
                  </p>
                  {validationErrors.length > 0 && (
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      Required: {validationErrors.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="form-group has-label">
            <label className="form-label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="form-input"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                style={{ 
                  paddingRight: '3rem',
                  borderColor: confirmPassword && password !== confirmPassword ? '#ef4444' : undefined
                }}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem' }}>
                ❌ Passwords do not match
              </p>
            )}
            {confirmPassword && password === confirmPassword && password.length > 0 && (
              <p style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem' }}>
                ✅ Passwords match
              </p>
            )}
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <Link to="/login" className="auth-link">
            Sign In
          </Link>
        </div>

        <div className="feature-list">
          <div className="feature-item">
            <span className="feature-icon">🔐</span>
            <span>Secure and encrypted</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">⚡</span>
            <span>Quick and easy setup</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🎯</span>
            <span>Start tracking instantly</span>
          </div>
        </div>
      </div>
    </div>
  );
}
