import { useState, useEffect, useCallback } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Guest, InvitationStatus, Note } from '../../types';
import { GuestEventBadge } from './GuestEventBadge';
import { StatusPicker } from '../invitations/StatusPicker';
import { NoteList } from '../notes/NoteList';
import { api } from '../../services/api';

interface Props {
  guest: Guest;
  weddingId: string;
  onChanged: () => void;
  onEdit: (guest: Guest) => void;
  onDelete: (guestId: string) => void;
}

export function GuestRow({ guest, weddingId, onChanged, onEdit, onDelete }: Props) {
  const [showNotes, setShowNotes] = useState(false);
  const [noteCount, setNoteCount] = useState<number | null>(null);

  const fetchNoteCount = useCallback(async () => {
    try {
      const notes = await api.get<Note[]>(`/api/notes?notableType=guest&notableId=${guest.id}`);
      setNoteCount(notes.length);
    } catch {
      // non-critical — badge simply won't show
    }
  }, [guest.id]);

  useEffect(() => { fetchNoteCount(); }, [fetchNoteCount]);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `guest-${guest.id}`,
    data: { guestId: guest.id, guestName: guest.name },
  });

  async function handleStatusChange(invitationId: string, status: InvitationStatus) {
    await api.put(`/api/weddings/${weddingId}/invitations/${invitationId}`, { status });
    onChanged();
  }

  return (
    <div
      ref={setNodeRef}
      className={`guest-row-wrapper ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="guest-row">
        <div className="guest-drag-handle" {...listeners} {...attributes} aria-label="Drag guest" />
        <div className="guest-info">
          <span className="guest-name">{guest.name}</span>
          <span className="guest-invited-by">{guest.invitedBy === 'bride' ? 'Bride' : 'Groom'}</span>
          {guest.contactEmail && <span className="guest-contact">{guest.contactEmail}</span>}
        </div>
        <div className="guest-events">
          {guest.invitations.length === 0 ? (
            <span className="no-events">No events assigned</span>
          ) : (
            guest.invitations.map(inv => (
              <div key={inv.invitationId} className="guest-event-row">
                <GuestEventBadge invitation={inv} />
                <StatusPicker
                  value={inv.status}
                  onChange={status => handleStatusChange(inv.invitationId, status)}
                />
              </div>
            ))
          )}
        </div>
        <div className="guest-actions">
          <button onClick={() => onEdit(guest)} className="btn-sm">Edit</button>
          <button onClick={() => setShowNotes(v => !v)} className={`btn-sm ${showNotes ? 'btn-sm-active' : ''} note-count-btn`}>
            Notes{noteCount != null && noteCount > 0 && (
              <span className="note-count-badge">{noteCount}</span>
            )}
          </button>
          {guest.invitations.length > 0 && (
            <button
              onClick={async () => {
                if (!confirm(`Remove ${guest.name} from all events?`)) return;
                await api.delete(`/api/weddings/${weddingId}/guests/${guest.id}/invitations`);
                onChanged();
              }}
              className="btn-sm btn-danger-sm"
            >
              Remove from all events
            </button>
          )}
          <button onClick={() => onDelete(guest.id)} className="btn-sm btn-danger-sm">Delete</button>
        </div>
      </div>

      {showNotes && (
        <div className="guest-notes">
          <NoteList notableType="guest" notableId={guest.id} onCountChange={setNoteCount} />
        </div>
      )}
    </div>
  );
}
