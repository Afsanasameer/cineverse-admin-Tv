import { useState } from 'react';
import { loginAdmin } from '../api/adminApi.js';
import { IconEye, IconEyeOff } from '../components/Icons.jsx';
import '../styles/login.css';

export default function LoginPage({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError('Please enter both username and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await loginAdmin(trimmedUser, password);
      const authPayload =
        data && typeof data === 'object'
          ? { ...data, username: data.username || trimmedUser }
          : { token: data, username: trimmedUser };
      onLoginSuccess(authPayload);
    } catch (err) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg" aria-hidden="true" />
      <div className="login-overlay" aria-hidden="true" />

      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <div className="login-header">
          <img src="/cineverse_logo.png" alt="Cineverse Logo" className="login-logo" />
          <span className="login-wordmark">Cineverse</span>
          <span className="login-admin-pill">Admin</span>
          <h1>Welcome to Cineverse Admin</h1>
          <p className="login-subtitle">Sign in to manage Android TV catalog &amp; streams</p>
        </div>

        {error && (
          <div className="error-banner" role="alert" style={{ marginBottom: 0 }}>
            {error}
          </div>
        )}

        <label className="form-field">
          <span className="login-field-label">Username</span>
          <input
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="admin"
            autoComplete="username"
            required
          />
        </label>

        <label className="form-field">
          <span className="login-field-label">Password</span>
          <div className="login-password-wrap">
            <input
              className="input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="login-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
            </button>
          </div>
        </label>

        <button type="submit" className="btn btn-primary login-submit-btn" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="login-footer-note">Authorized administrative access only.</p>
      </form>
    </div>
  );
}
