import { useState, FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';

interface Props {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: Props) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Log In</h2>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Email
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
      </label>
      <label>
        Password
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
      </label>
      <button type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log In'}</button>
    </form>
  );
}
