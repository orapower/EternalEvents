import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { WeddingSummary, SummaryEvent, SummaryGuest, SummaryNote, Wedding } from '../types';
import { api, ApiClientError } from '../services/api';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';

const STATUS_LABELS: Record<string, string> = {
  total: 'Total',
  newlyAdded: 'New',
  invited: 'Invited',
  accepted: 'Accepted',
  declined: 'Declined',
};

const STATUS_COLORS: Record<string, string> = {
  newlyAdded: '#999',
  invited: '#0066cc',
  accepted: '#2a9d2a',
  declined: '#c92006',
};

const STATUS_BADGE_COLORS: Record<string, { bg: string; color: string }> = {
  newly_added: { bg: '#f0f0f0', color: '#555' },
  invited: { bg: '#e5f0ff', color: '#0066cc' },
  accepted: { bg: '#e8f7e8', color: '#2a9d2a' },
  declined: { bg: '#fde8e6', color: '#c92006' },
};

function SummaryNoteView({ note }: { note: SummaryNote }) {
  let content: object | string;
  try {
    content = JSON.parse(note.body);
  } catch {
    content = note.body;
  }
  const editor = useEditor({ extensions: [StarterKit, Underline], content, editable: false });
  return (
    <div className="summary-note-item">
      <span className="note-date">{new Date(note.createdAt).toLocaleString()}</span>
      <EditorContent editor={editor} className="note-body" />
    </div>
  );
}

function EventCard({ event, guests }: { event: SummaryEvent; guests: SummaryGuest[] }) {
  const eventGuests = guests.filter(g =>
    g.invitations.some(inv => inv.eventId === event.id)
  );

  return (
    <div className="summary-event-card">
      <div className="summary-card-header">
        <h3>{event.name}</h3>
        <span className="event-date">
          {new Date(event.eventDatetime).toLocaleDateString(undefined, { dateStyle: 'medium' })}{' '}
          {new Date(event.eventDatetime).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </span>
        <span className="event-location">{event.location}</span>
      </div>

      {eventGuests.length > 0 ? (
        <ul className="summary-event-guest-list">
          {eventGuests.map(g => {
            const inv = g.invitations.find(i => i.eventId === event.id)!;
            const colors = STATUS_BADGE_COLORS[inv.status] ?? { bg: '#f0f0f0', color: '#555' };
            return (
              <li key={g.id} className="summary-event-guest-row">
                <span className="summary-guest-name">{g.name}</span>
                <span className="status-badge" style={{ background: colors.bg, color: colors.color }}>
                  {inv.status.replace('_', ' ')}
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="summary-empty-notes">No guests assigned</p>
      )}

      <div className="dashboard-counts">
        {(['total', 'newlyAdded', 'invited', 'accepted', 'declined'] as const).map(key => (
          <div key={key} className={`count-tile count-${key}`}>
            <span className="count-value" style={{ color: key !== 'total' ? STATUS_COLORS[key] : undefined }}>
              {event.counts[key]}
            </span>
            <span className="count-label">{STATUS_LABELS[key]}</span>
          </div>
        ))}
      </div>

      {event.notes.length > 0 && (
        <div className="summary-notes">
          <p className="summary-notes-heading">Notes</p>
          {event.notes.map(n => <SummaryNoteView key={n.id} note={n} />)}
        </div>
      )}
    </div>
  );
}

export function WeddingSummaryPage() {
  const { weddingId } = useParams<{ weddingId: string }>();
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [summary, setSummary] = useState<WeddingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!weddingId) return;
    Promise.all([
      api.get<Wedding>(`/api/weddings/${weddingId}`),
      api.get<WeddingSummary>(`/api/weddings/${weddingId}/summary`),
    ])
      .then(([w, s]) => { setWedding(w); setSummary(s); })
      .catch(err => setError(err instanceof ApiClientError ? err.message : 'Failed to load summary'))
      .finally(() => setLoading(false));
  }, [weddingId]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!summary || !wedding) return null;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>{wedding.name}</h1>
          <p className="wedding-date">
            {new Date(wedding.weddingDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
          </p>
          {wedding.description && <p className="wedding-desc">{wedding.description}</p>}
        </div>
        <div className="page-actions">
          <Link to={`/weddings/${weddingId}`} className="btn-secondary">Back to Dashboard</Link>
        </div>
      </div>

      <section className="summary-section">
        <h2>Events</h2>
        {summary.events.length === 0
          ? <p className="empty-state">No events added yet.</p>
          : summary.events.map(ev => <EventCard key={ev.id} event={ev} guests={summary.guests} />)
        }
      </section>

      <section className="summary-section">
        <h2>Wedding Notes</h2>
        {summary.weddingNotes.length === 0
          ? <p className="empty-state">No wedding notes yet.</p>
          : summary.weddingNotes.map(n => <SummaryNoteView key={n.id} note={n} />)
        }
      </section>
    </div>
  );
}
