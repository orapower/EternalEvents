import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DndContext, PointerSensor, useSensor, useSensors, pointerWithin } from '@dnd-kit/core';
import { Guest, Event, PaginationMeta } from '../types';
import { api, ApiClientError } from '../services/api';
import { GuestRow } from '../components/guests/GuestRow';
import { GuestForm } from '../components/guests/GuestForm';
import { DragLayer } from '../components/shared/DragLayer';
import { useDragDrop } from '../hooks/useDragDrop';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';
import { useDroppable } from '@dnd-kit/core';

function EventDropTarget({ event, weddingId }: { event: Event; weddingId: string }) {
  const { setNodeRef, isOver } = useDroppable({ id: `event-${event.id}` });
  return (
    <div ref={setNodeRef} className={`event-drop-chip ${isOver ? 'drop-over' : ''}`} title={event.location}>
      {event.name}
    </div>
  );
}

export function GuestsPage() {
  const { weddingId } = useParams<{ weddingId: string }>();
  const [guests, setGuests] = useState<Guest[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingGuest, setEditingGuest] = useState<Guest | null | 'new'>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const load = useCallback(async () => {
    if (!weddingId) return;
    try {
      const [guestData, eventData] = await Promise.all([
        api.getPaginated<Guest>(`/api/weddings/${weddingId}/guests?page=${page}&pageSize=25`),
        api.get<Event[]>(`/api/weddings/${weddingId}/events`),
      ]);
      setGuests(guestData.data);
      setMeta(guestData.meta);
      setEvents(eventData);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load guests');
    } finally {
      setLoading(false);
    }
  }, [weddingId, page]);

  useEffect(() => { load(); }, [load]);

  async function handleDrop(draggableId: string, droppableId: string, data: Record<string, unknown>) {
    if (!weddingId || !droppableId.startsWith('event-')) return;
    const guestId = data.guestId as string;
    const eventId = droppableId.replace('event-', '');
    try {
      await api.post(`/api/weddings/${weddingId}/invitations`, { guestId, eventId });
      await load();
    } catch {
      // ignore duplicate
    }
  }

  const { activeLabel, handleDragStart, handleDragEnd } = useDragDrop({ onDrop: handleDrop });

  async function handleDelete(guestId: string) {
    if (!weddingId || !confirm('Delete this guest?')) return;
    await api.delete(`/api/weddings/${weddingId}/guests/${guestId}`);
    await load();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to={`/weddings/${weddingId}`} className="back-link">← Wedding</Link>
          <h1>Guests</h1>
        </div>
        <button onClick={() => setEditingGuest('new')} className="btn-primary">+ Add Guest</button>
      </div>

      {error && <ErrorMessage message={error} />}

      {editingGuest && (
        <div className="modal-overlay">
          <div className="modal">
            <GuestForm
              weddingId={weddingId!}
              guest={editingGuest === 'new' ? undefined : editingGuest}
              onSuccess={() => { setEditingGuest(null); load(); }}
              onCancel={() => setEditingGuest(null)}
            />
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="events-drop-bar">
          <span className="drop-bar-label">Drop guests onto an event:</span>
          {events.map(ev => (
            <EventDropTarget key={ev.id} event={ev} weddingId={weddingId!} />
          ))}
        </div>

        <div className="guest-grid">
          {guests.length === 0 ? (
            <p className="empty-state">No guests yet.</p>
          ) : (
            guests.map(g => (
              <GuestRow
                key={g.id}
                guest={g}
                weddingId={weddingId!}
                onChanged={load}
                onEdit={setEditingGuest}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
        <DragLayer activeLabel={activeLabel} />
      </DndContext>

      {meta && meta.totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>Prev</button>
          <span>{page} / {meta.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={page === meta.totalPages}>Next</button>
        </div>
      )}
    </div>
  );
}
