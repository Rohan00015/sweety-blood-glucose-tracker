import { useState } from 'react';
import { api } from './api.js';

export default function AuthForm({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      onLogin(await api('POST', isNew ? '/auth/register' : '/auth/login', fields));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>Sweety</h1>
      <p>Record your blood glucose and see how your days and months compare.</p>
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>{isNew ? 'Create an account' : 'Log in'}</h2>
        {isNew && (
          <label>
            Name
            <input name="name" autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" />
        </label>
        <label>
          {isNew ? 'Password (at least 8 characters)' : 'Password'}
          <input
            name="password"
            type="password"
            autoComplete={isNew ? 'new-password' : 'current-password'}
          />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{isNew ? 'Create account' : 'Log in'}</button>
        <button
          type="button"
          className="quiet"
          onClick={() => {
            setIsNew(!isNew);
            setError('');
          }}
        >
          {isNew ? 'I already have an account' : 'Create an account'}
        </button>
      </form>
    </main>
  );
}
