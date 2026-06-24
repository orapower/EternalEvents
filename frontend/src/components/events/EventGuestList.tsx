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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
