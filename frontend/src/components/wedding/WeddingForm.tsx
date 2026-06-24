import { useState, FormEvent } from 'react';
import { Wedding } from '../../types';
import { api, ApiClientError } from '../../services/api';

interface Props {
  wedding?: Wedding;
  onSuccess: (wedding: Wedding) => void;
  onCancel?: () => void;
}

export function WeddingForm({ wedding, onSuccess, onCancel }: Props) {
  const [name, setName] = useState(wedding?.name ?? '');
  const [weddingDate, setWeddingDate] = useState(wedding?.weddingDate ?? '');
  const [description, setDescription] = useState(wedding?.description ?? '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { name, weddingDate, description: description || null };
      const result = wedding
        ? await api.put<Wedding>(`/api/weddings/${wedding.id}`, payload)
        : await api.post<Wedding>('/api/weddings', payload);
      onSuccess(result);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save wedding');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <h2>{wedding ? 'Edit Wedding' : 'Create Wedding'}</h2>
      {error && <p className="form-error" role="alert">{error}</p>}
      <label>
        Wedding Name *
        <input type="text" value={name} onChange={e => setName(e.target.value)} required maxLength={255} />
      </label>
      <label>
        Date *
        <input type="date" value={weddingDate} onChange={e => setWeddingDate(e.target.value)} required />
      </label>
      <label>
        Description
        <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} />
      </label>
      <div className="form-actions">
        <button type="submit" disabled={loading}>{loading ? 'Saving…' : wedding ? 'Save Changes' : 'Create Wedding'}</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
      </div>
    </form>
  );
}
