import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import acollalogo from '../../assets/acollalogo.png';
import { checkAdmin, getStoredPassword, loginAdmin, storePassword } from '../../lib/blogApi.js';
import { AdminAuthContext } from './adminAuth.js';
import './Admin.css';

export default function AdminGate({ children }) {
  const [status, setStatus] = useState('checking');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const stored = getStoredPassword();
    if (!stored) {
      setStatus('login');
      return undefined;
    }
    checkAdmin(stored)
      .then(() => {
        if (active) setStatus('authed');
      })
      .catch(() => {
        storePassword('');
        if (active) setStatus('login');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!password.trim()) {
      setError('Enter the admin password.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await loginAdmin(password);
      storePassword(password);
      setPassword('');
      setStatus('authed');
    } catch (err) {
      setError(err.message || 'Incorrect password.');
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    storePassword('');
    setStatus('login');
    setPassword('');
    setError('');
  };

  if (status === 'checking') {
    return (
      <div className="admin-auth">
        <div className="admin-auth-card">
          <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i>
          <p>Checking admin session...</p>
        </div>
      </div>
    );
  }

  if (status === 'login') {
    return (
      <div className="admin-auth">
        <form className="admin-auth-card" onSubmit={handleLogin}>
          <Link to="/" className="admin-auth-logo" aria-label="A Collab Media home">
            <img src={acollalogo} alt="A Collab Media logo" />
          </Link>
          <div className="admin-auth-badge">
            <i className="fas fa-lock" aria-hidden="true"></i> Admin
          </div>
          <h1>Blog dashboard</h1>
          <p>Enter the admin password to manage blog posts and SEO.</p>

          <label className="admin-field">
            <span>Password</span>
            <div className="admin-password-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter admin password"
                autoFocus
                autoComplete="current-password"
              />
              <button
                type="button"
                className="admin-password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
              </button>
            </div>
          </label>

          {error && (
            <div className="admin-alert admin-alert--error" role="alert">
              <i className="fas fa-circle-exclamation" aria-hidden="true"></i> {error}
            </div>
          )}

          <button type="submit" className="admin-btn admin-btn--primary admin-btn--full" disabled={submitting}>
            {submitting ? <i className="fas fa-circle-notch fa-spin" aria-hidden="true"></i> : <i className="fas fa-right-to-bracket" aria-hidden="true"></i>}
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>

          <Link to="/" className="admin-auth-back">
            <i className="fas fa-arrow-left" aria-hidden="true"></i> Back to website
          </Link>
        </form>
      </div>
    );
  }

  return (
    <AdminAuthContext.Provider value={{ logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
