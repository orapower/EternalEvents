import { useState, FormEvent } from 'react';
import { Guest, InvitedBy } from '../../types';
import { api, ApiClientError } from '../../services/api';

interface Props {
  weddingId: string;
  guest?: Guest;
  onSuccess: (guest: Guest) => void;
  onCancel?: () => void;
}

export function GuestForm({ weddingId, guest, onSuccess, onCancel }: Props) {
  const [name, setName] = useState(guest?.name ?? '');
  const [contactEmail, setContactEmail] = useState(guest?.contactEmail ?? '');
  const [contactPhone, setContactPhone] = useState(guest?.contactPhone ?? '');
  const [invitedBy, setInvitedBy] = useState<InvitedBy>(guest?.invitedBy ?? 'bride');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        name,
        invitedBy,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
      };
      const result = guest
        ? await api.put<Guest>(`/api/weddings/${weddingId}/guests/${guest.id}`, payload)
        : await api.post<Guest>(`/api/weddings/${weddingId}/guests`, payload);
      onSuccess(result);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save guest');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h3>{guest ? 'Edit Guest' : 'Add Guest'}</h3>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Name *
        <input type="text" value={name} onChange={e => setName(e.target.value)} required maxLength={255} />
      </label>
      <label>
        Invited By *
        <select value={invitedBy} onChange={e => setInvitedBy(e.target.value as InvitedBy)}>
          <option value="bride">Bride</option>
          <option value="groom">Groom</option>
        </select>
      </label>
      <label>
        Email
        <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
      </label>
      <label>
        Phone
        <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} />
      </label>
      <div className="form-actions">
        <button type="submit" disabled={loading}>{loading ? 'Saving…' : guest ? 'Save' : 'Add Guest'}</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
      </div>
    </form>
  );
}
