import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DndContext, PointerSensor, useSensor, useSensors, pointerWithin } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { Event, Guest } from '../types';
import { api, ApiClientError } from '../services/api';
import { EventForm } from '../components/events/EventForm';
import { EventGuestList } from '../components/events/EventGuestList';
import { DragLayer } from '../components/shared/DragLayer';
import { useDragDrop } from '../hooks/useDragDrop';
import { NoteList } from '../components/notes/NoteList';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorMessage } from '../components/shared/ErrorMessage';

function DraggableGuest({ guest }: { guest: Guest }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `guest-${guest.id}`,
    data: { guestId: guest.id, guestName: guest.name },
  });
  return (
    <div
      ref={setNodeRef}
      className={`guest-chip ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      {...listeners}
      {...attributes}
    >
      {guest.name}
    </div>
  );
}

export function EventsPage() {
  const { weddingId } = useParams<{ weddingId: string }>();
  const [events, setEvents] = useState<Event[]>([]);
  const [allGuests, setAllGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingEvent, setEditingEvent] = useState<Event | null | 'new'>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const load = useCallback(async () => {
    if (!weddingId) return;
    try {
      const [eventData, guestData] = await Promise.all([
        api.get<Event[]>(`/api/weddings/${weddingId}/events`),
        api.getPaginated<Guest>(`/api/weddings/${weddingId}/guests?pageSize=200`),
      ]);
      setEvents(eventData);
      setAllGuests(guestData.data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [weddingId]);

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

  async function handleDeleteEvent(eventId: string) {
    if (!weddingId || !confirm('Delete this event?')) return;
    await api.delete(`/api/weddings/${weddingId}/events/${eventId}`);
    await load();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <Link to={`/weddings/${weddingId}`} className="back-link">← Wedding</Link>
          <h1>Events</h1>
        </div>
        <button onClick={() => setEditingEvent('new')} className="btn-primary">+ Add Event</button>
      </div>

      {error && <ErrorMessage message={error} />}

      {editingEvent && (
        <div className="modal-overlay">
          <div className="modal">
            <EventForm
              weddingId={weddingId!}
              event={editingEvent === 'new' ? undefined : editingEvent}
              onSuccess={() => { setEditingEvent(null); load(); }}
              onCancel={() => setEditingEvent(null)}
            />
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="events-layout">
          <div className="guest-sidebar">
            <h3>Drag guests onto events</h3>
            <div className="guest-chip-list">
              {allGuests.map(g => <DraggableGuest key={g.id} guest={g} />)}
            </div>
          </div>

          <div className="event-columns">
            {events.length === 0 ? (
              <p className="empty-state">No events yet.</p>
            ) : (
              events.map(ev => (
                <div key={ev.id} className="event-column">
                  <div className="event-column-header">
                    <div>
                      <h2>{ev.name}</h2>
                      <p className="event-meta">
                        {new Date(ev.eventDatetime).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                        {' · '}{ev.location}
                      </p>
                    </div>
                    <div className="event-column-actions">
                      <button onClick={() => setEditingEvent(ev)} className="btn-sm">Edit</button>
                      <button onClick={() => handleDeleteEvent(ev.id)} className="btn-sm btn-danger-sm">Delete</button>
                      {(ev.invitations ?? []).length > 0 && (
                        <button
                          onClick={async () => {
                            if (!confirm(`Remove all guests from ${ev.name}?`)) return;
                            await api.delete(`/api/weddings/${weddingId}/events/${ev.id}/invitations`);
                            await load();
                          }}
                          className="btn-sm btn-danger-sm"
                        >
                          Remove all guests
                        </button>
                      )}
                      <button onClick={() => setExpandedEventId(expandedEventId === ev.id ? null : ev.id)} className="btn-sm">
                        Notes
                      </button>
                    </div>
                  </div>
                  <EventGuestList
                    eventId={ev.id}
                    weddingId={weddingId!}
                    invitations={ev.invitations ?? []}
                    onStatusChange={load}
                  />
                  {expandedEventId === ev.id && (
                    <div className="event-notes">
                      <NoteList notableType="event" notableId={ev.id} />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        <DragLayer activeLabel={activeLabel} />
      </DndContext>
    </div>
  );
}
