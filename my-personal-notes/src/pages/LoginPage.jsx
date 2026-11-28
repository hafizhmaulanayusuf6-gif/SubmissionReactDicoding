import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StickyNote, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { signIn, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn({ email: cleanEmail, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.');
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

        <h1 className="auth-heading">Sign in</h1>
        <p className="auth-subtext">
          Enter your email and password to open your notes workspace.
        </p>

        {!isConfigured && (
          <div className="auth-config-banner" role="status">
            <strong>Supabase setup required</strong>
            Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to a
            local <code>.env</code> file (see <code>.env.example</code>) to enable sign in
            and note syncing.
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

        <form className="form-stack" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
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
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--full"
            disabled={submitting || !isConfigured}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          New here?{' '}
          <Link to="/register" className="auth-link">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default LoginPage;
