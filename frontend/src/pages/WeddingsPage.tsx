import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Wedding } from '../types';
import { api, ApiClientError } from '../services/api';
import { WeddingForm } from '../components/wedding/WeddingForm';
import { WeddingCountdown } from '../components/wedding/WeddingCountdown';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';

export function WeddingsPage() {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  async function load() {
    try {
      const data = await api.get<Wedding[]>('/api/weddings');
      setWeddings(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load weddings');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function handleCreated(wedding: Wedding) {
    setShowForm(false);
    navigate(`/weddings/${wedding.id}`);
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Your Weddings</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary">+ New Wedding</button>
      </div>

      {error && <ErrorMessage message={error} />}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <WeddingForm onSuccess={handleCreated} onCancel={() => setShowForm(false)} />
          </div>
        </div>
      )}

      {weddings.length === 0 ? (
        <p className="empty-state">No weddings yet. Create your first wedding above.</p>
      ) : (
        <ul className="wedding-list">
          {weddings.map(w => (
            <li key={w.id} className="wedding-card">
              <Link to={`/weddings/${w.id}`}>
                <h2>{w.name}</h2>
                <p className="wedding-date">{new Date(w.weddingDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                {w.description && <p className="wedding-desc">{w.description}</p>}
                <div className="wedding-meta">
                  <span>{w.eventCount} event{w.eventCount !== 1 ? 's' : ''}</span>
                  <span>{w.guestCount} guest{w.guestCount !== 1 ? 's' : ''}</span>
                </div>
                <WeddingCountdown weddingDate={w.weddingDate} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
