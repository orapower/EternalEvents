import { useNavigate, Link } from 'react-router-dom';
import { LoginForm } from '../components/auth/LoginForm';
import { api } from '../services/api';
import { Wedding } from '../types';

export function LoginPage() {
  const navigate = useNavigate();

  async function handleSuccess() {
    try {
      const weddings = await api.get<Wedding[]>('/api/weddings');
      if (weddings.length === 1) {
        navigate(`/weddings/${weddings[0].id}`, { replace: true });
      } else {
        navigate('/weddings', { replace: true });
      }
    } catch {
      navigate('/weddings', { replace: true });
    }
  }

  return (
    <div className="auth-page">
      <LoginForm onSuccess={handleSuccess} />
      <p className="auth-switch">
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
