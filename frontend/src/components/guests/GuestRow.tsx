import { useDraggable } from '@dnd-kit/core';
import { Guest } from '../../types';
import { GuestEventBadge } from './GuestEventBadge';
import { StatusPicker } from '../invitations/StatusPicker';
import { InvitationStatus } from '../../types';
import { api } from '../../services/api';

interface Props {
  guest: Guest;
  weddingId: string;
  onChanged: () => void;
  onEdit: (guest: Guest) => void;
  onDelete: (guestId: string) => void;
}

export function GuestRow({ guest, weddingId, onChanged, onEdit, onDelete }: Props) {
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
      className={`guest-row ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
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
        <button onClick={() => onDelete(guest.id)} className="btn-sm btn-danger-sm">Delete</button>
      </div>
    </div>
  );
}
