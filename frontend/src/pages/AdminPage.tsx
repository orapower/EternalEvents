import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wedding, User, UserRole } from '../types';
import { api, ApiClientError } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';

export function AdminPage() {
  const { user: currentUser } = useAuth();
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'weddings' | 'users'>('weddings');

  async function load() {
    try {
      const [weddingData, userData] = await Promise.all([
        api.get<Wedding[]>('/api/admin/weddings'),
        api.get<User[]>('/api/admin/users'),
      ]);
      setWeddings(weddingData);
      setUsers(userData);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleRoleChange(userId: string, role: UserRole) {
    if (userId === currentUser?.id && role === 'editor') {
      if (!confirm('Demoting yourself will remove admin access. Continue?')) return;
    }
    try {
      await api.patch(`/api/admin/users/${userId}`, { role });
      await load();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : 'Failed to update role');
    }
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin</h1>
      </div>
      {error && <ErrorMessage message={error} />}

      <div className="admin-tabs">
        <button onClick={() => setTab('weddings')} className={tab === 'weddings' ? 'active' : ''}>
          Weddings ({weddings.length})
        </button>
        <button onClick={() => setTab('users')} className={tab === 'users' ? 'active' : ''}>
          Users ({users.length})
        </button>
      </div>

      {tab === 'weddings' && (
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Date</th><th>Events</th><th>Guests</th><th></th></tr>
          </thead>
          <tbody>
            {weddings.map(w => (
              <tr key={w.id}>
                <td>{w.name}</td>
                <td>{new Date(w.weddingDate).toLocaleDateString()}</td>
                <td>{w.eventCount}</td>
                <td>{w.guestCount}</td>
                <td><Link to={`/weddings/${w.id}`} className="btn-sm">View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {tab === 'users' && (
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={e => handleRoleChange(u.id, e.target.value as UserRole)}
                  >
                    <option value="editor">Editor</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
