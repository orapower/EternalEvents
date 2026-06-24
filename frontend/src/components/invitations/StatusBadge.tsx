import { InvitationStatus } from '../../types';

const LABELS: Record<InvitationStatus, string> = {
  newly_added: 'Newly Added',
  invited: 'Invited',
  accepted: 'Accepted',
  declined: 'Declined',
};

const COLORS: Record<InvitationStatus, string> = {
  newly_added: '#999',
  invited: '#0066cc',
  accepted: '#2a9d2a',
  declined: '#c92006',
};

interface Props {
  status: InvitationStatus;
}

export function StatusBadge({ status }: Props) {
  return (
    <span
      className="status-badge"
      style={{ backgroundColor: COLORS[status], color: '#fff' }}
    >
      {LABELS[status]}
    </span>
  );
}
