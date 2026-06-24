import { useState, FormEvent } from 'react';
import { Event } from '../../types';
import { api, ApiClientError } from '../../services/api';

interface Props {
  weddingId: string;
  event?: Event;
  onSuccess: (event: Event) => void;
  onCancel?: () => void;
}

export function EventForm({ weddingId, event, onSuccess, onCancel }: Props) {
  const [name, setName] = useState(event?.name ?? '');
  const [eventDatetime, setEventDatetime] = useState(
    event ? event.eventDatetime.slice(0, 16) : ''
  );
  const [location, setLocation] = useState(event?.location ?? '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { name, eventDatetime, location };
      const result = event
        ? await api.put<Event>(`/api/weddings/${weddingId}/events/${event.id}`, payload)
        : await api.post<Event>(`/api/weddings/${weddingId}/events`, payload);
      onSuccess(result);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save event');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h3>{event ? 'Edit Event' : 'Add Event'}</h3>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Name *
        <input type="text" value={name} onChange={e => setName(e.target.value)} required maxLength={255} />
      </label>
      <label>
        Date & Time *
        <input type="datetime-local" value={eventDatetime} onChange={e => setEventDatetime(e.target.value)} required />
      </label>
      <label>
        Location *
        <input type="text" value={location} onChange={e => setLocation(e.target.value)} required maxLength={500} />
      </label>
      <div className="form-actions">
        <button type="submit" disabled={loading}>{loading ? 'Saving…' : event ? 'Save' : 'Add Event'}</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
      </div>
    </form>
  );
}
