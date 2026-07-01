import { useState, FormEvent } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import { useAuth } from '../../context/AuthContext';
import { ApiClientError } from '../../services/api';

interface Props {
  onSuccess: () => void;
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string;

export function RegisterForm({ onSuccess }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!captchaToken) {
      setError('Please complete the security check.');
      return;
    }
    setLoading(true);
    try {
      await register(name, email, password, captchaToken);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Create Account</h2>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Name
        <input type="text" value={name} onChange={e => setName(e.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
      </label>
      <label>
        Password <span className="hint">(8+ characters)</span>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="new-password" />
      </label>
      <Turnstile
        siteKey={SITE_KEY}
        onSuccess={token => setCaptchaToken(token)}
        onExpire={() => setCaptchaToken('')}
        onError={() => setCaptchaToken('')}
      />
      <button type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create Account'}</button>
    </form>
  );
}
