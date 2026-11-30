// src/components/AuthForm.jsx - Login / Signup. Props: onAuth(token, user)
import { useState } from 'react';
import { api, setToken } from '../api/api.js';

export function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) { setError('Valid email is required.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setBusy(true);
    try {
      const res = mode === 'login' ? await api.login(email, password) : await api.signup(email, password);
      setToken(res.token);
      onAuth(res.token, res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="form-section" aria-labelledby="auth-heading">
      <h2 id="auth-heading">{mode === 'login' ? 'Login' : 'Sign up'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="auth-email">Email</label>
          <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="auth-password">Password</label>
          <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        </div>
        {error && <p role="alert" style={{ color: '#dc2626' }}>{error}</p>}
        <button type="submit" className="btn-add" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Sign up'}
        </button>
      </form>
      <p>
        {mode === 'login' ? 'No account? ' : 'Have an account? '}
        <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
          {mode === 'login' ? 'Sign up' : 'Login'}
        </button>
      </p>
    </section>
  );
}