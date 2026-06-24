import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/', { replace: true });
  }

  if (!user) return null;

  return (
    <nav className="navbar">
      <Link to="/weddings" className="nav-brand">Eternal Events</Link>
      <div className="nav-links">
        <Link to="/weddings">My Weddings</Link>
        {user.role === 'admin' && <Link to="/admin">Admin</Link>}
      </div>
      <div className="nav-user">
        <span>{user.name}</span>
        <button onClick={handleLogout} className="btn-secondary btn-sm">Log out</button>
      </div>
    </nav>
  );
}
