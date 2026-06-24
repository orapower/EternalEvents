import { GuestInvitation } from '../../types';
import { StatusBadge } from '../invitations/StatusBadge';

interface Props {
  invitation: GuestInvitation;
}

export function GuestEventBadge({ invitation }: Props) {
  return (
    <div className="guest-event-badge">
      <span className="event-name">{invitation.event.name}</span>
      <StatusBadge status={invitation.status} />
    </div>
  );
}
