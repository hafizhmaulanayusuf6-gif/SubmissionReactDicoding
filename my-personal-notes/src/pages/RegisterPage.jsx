import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StickyNote, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function RegisterPage() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signUp({ email: cleanEmail, password });
      if (result.needsEmailConfirmation) {
        setSuccessMessage(
          'Account created. Please check your email inbox and confirm your address before signing in.',
        );
        setPassword('');
        setConfirmPassword('');
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-canvas">
      <div className="auth-shell">
        <div className="auth-brand">
          <span className="auth-brand__mark" aria-hidden="true">
            <StickyNote size={18} strokeWidth={2.2} />
          </span>
          <span className="auth-brand__name">My Personal Notes</span>
        </div>

        <h1 className="auth-heading">Create account</h1>
        <p className="auth-subtext">
          Set up a personal account to keep your notes private and synced.
        </p>

        {!isConfigured && (
          <div className="auth-config-banner" role="status">
            <strong>Supabase setup required</strong>
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to a
            local <code>.env</code> file (see <code>.env.example</code>) to enable
            registration.
          </div>
        )}

        {error && (
          <div
            className="note-input__feedback note-input__feedback--error"
            role="alert"
            style={{ marginBottom: '16px' }}
          >
            <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        {successMessage && (
          <div
            className="note-input__feedback note-input__feedback--success"
            role="status"
            style={{ marginBottom: '16px' }}
          >
            <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{successMessage}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              className="form-input"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              className="form-input"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-confirm">
              Confirm password
            </label>
            <input
              id="register-confirm"
              className="form-input"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting || !isConfigured}
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default RegisterPage;
