import { useDroppable } from '@dnd-kit/core';
import { InvitationWithGuest, InvitationStatus } from '../../types';
import { StatusPicker } from '../invitations/StatusPicker';
import { api } from '../../services/api';

interface Props {
  eventId: string;
  weddingId: string;
  invitations: InvitationWithGuest[];
  onStatusChange: () => void;
}

export function EventGuestList({ eventId, weddingId, invitations, onStatusChange }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: `event-${eventId}` });

  async function handleStatusChange(invitationId: string, status: InvitationStatus) {
    await api.put(`/api/weddings/${weddingId}/invitations/${invitationId}`, { status });
    onStatusChange();
  }

  async function handleDelete(invitationId: string, guestName: string) {
    if (!confirm(`Remove ${guestName} from this event?`)) return;
    await api.delete(`/api/weddings/${weddingId}/invitations/${invitationId}`);
    onStatusChange();
  }

  return (
    <div
      ref={setNodeRef}
      className={`event-guest-list droppable ${isOver ? 'drop-over' : ''}`}
      data-event-id={eventId}
    >
      {invitations.length === 0 ? (
        <p className="drop-hint">Drop guests here</p>
      ) : (
        <ul>
          {invitations.map(inv => (
            <li key={inv.id} className="event-guest-item">
              <span className="guest-name">{inv.Guest?.name ?? 'Unknown'}</span>
              <StatusPicker
                value={inv.status}
                onChange={status => handleStatusChange(inv.id, status)}
              />
              <button
                onClick={() => handleDelete(inv.id, inv.Guest?.name ?? 'this guest')}
                className="btn-sm btn-danger-sm"
                title="Remove from event"
              >
                × Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
