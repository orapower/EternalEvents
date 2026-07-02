import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Wedding, DashboardEvent } from '../types';
import { api, ApiClientError } from '../services/api';
import { Dashboard } from '../components/wedding/Dashboard';
import { WeddingCountdown } from '../components/wedding/WeddingCountdown';
import { WeddingForm } from '../components/wedding/WeddingForm';
import { CollaboratorsPanel } from '../components/wedding/CollaboratorsPanel';
import { NoteList } from '../components/notes/NoteList';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';
import { useAuth } from '../hooks/useAuth';

export function WeddingDashboardPage() {
  const { weddingId } = useParams<{ weddingId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [dashboardEvents, setDashboardEvents] = useState<DashboardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [showCollaborators, setShowCollaborators] = useState(false);

  async function load() {
    if (!weddingId) return;
    try {
      const [w, dash] = await Promise.all([
        api.get<Wedding>(`/api/weddings/${weddingId}`),
        api.get<DashboardEvent[]>(`/api/weddings/${weddingId}/dashboard`),
      ]);
      setWedding(w);
      setDashboardEvents(dash);
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'NOT_FOUND') {
        navigate('/weddings', { replace: true });
      } else {
        setError(err instanceof ApiClientError ? err.message : 'Failed to load wedding');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [weddingId]);

  async function handleDelete() {
    if (!weddingId || !confirm('Delete this wedding and all its data?')) return;
    try {
      await api.delete(`/api/weddings/${weddingId}`);
      navigate('/weddings', { replace: true });
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : 'Failed to delete wedding');
    }
  }

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!wedding) return null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{wedding.name}</h1>
          <p className="wedding-date">
            {new Date(wedding.weddingDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
          <WeddingCountdown weddingDate={wedding.weddingDate} />
          {wedding.description && <p className="wedding-desc">{wedding.description}</p>}
        </div>
        <div className="page-actions">
          <button onClick={() => setEditMode(true)} className="btn-secondary">Edit</button>
          <button onClick={() => setShowCollaborators(v => !v)} className="btn-secondary">Editors</button>
          {(wedding.isOwner || user?.role === 'admin') && (
            <button onClick={handleDelete} className="btn-danger">Delete</button>
          )}
        </div>
      </div>

      {editMode && (
        <div className="modal-overlay">
          <div className="modal">
            <WeddingForm
              wedding={wedding}
              onSuccess={updated => { setWedding(updated); setEditMode(false); }}
              onCancel={() => setEditMode(false)}
            />
          </div>
        </div>
      )}

      {showCollaborators && wedding.editors && (
        <CollaboratorsPanel
          weddingId={wedding.id}
          editors={wedding.editors}
          isOwner={wedding.isOwner}
          onUpdate={load}
        />
      )}

      <nav className="wedding-nav">
        <Link to={`/weddings/${weddingId}/guests`} className="btn-nav">Guests</Link>
        <Link to={`/weddings/${weddingId}/events`} className="btn-nav">Events</Link>
        <Link to={`/weddings/${weddingId}/summary`} className="btn-nav">Summary</Link>
      </nav>

      <section className="dashboard-section">
        <h2>Event Dashboard</h2>
        <Dashboard events={dashboardEvents} weddingId={weddingId!} />
      </section>

      <section className="notes-section">
        <h2>Notes</h2>
        <NoteList notableType="wedding" notableId={wedding.id} />
      </section>
    </div>
  );
}
