import { InvitationStatus } from '../../types';

const STATUSES: InvitationStatus[] = ['newly_added', 'invited', 'accepted', 'declined'];

const LABELS: Record<InvitationStatus, string> = {
  newly_added: 'Newly Added',
  invited: 'Invited',
  accepted: 'Accepted',
  declined: 'Declined',
};

interface Props {
  value: InvitationStatus;
  onChange: (status: InvitationStatus) => void;
  disabled?: boolean;
}

export function StatusPicker({ value, onChange, disabled }: Props) {
  return (
    <select
      className="status-picker"
      value={value}
      onChange={e => onChange(e.target.value as InvitationStatus)}
      disabled={disabled}
      aria-label="Invitation status"
    >
      {STATUSES.map(s => (
        <option key={s} value={s}>{LABELS[s]}</option>
      ))}
    </select>
  );
}
