import { useState, FormEvent } from 'react';
import { WeddingEditor } from '../../types';
import { api, ApiClientError } from '../../services/api';

interface Props {
  weddingId: string;
  editors: WeddingEditor[];
  isOwner: boolean;
  onUpdate: () => void;
}

export function CollaboratorsPanel({ weddingId, editors, isOwner, onUpdate }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post(`/api/weddings/${weddingId}/users`, { email });
      setEmail('');
      onUpdate();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to add editor');
    } finally {
      setLoading(false);
    }
  }

  async function handleRemove(userId: string) {
    try {
      await api.delete(`/api/weddings/${weddingId}/users/${userId}`);
      onUpdate();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : 'Failed to remove editor');
    }
  }

  return (
    <div className="collaborators-panel">
      <h3>Editors</h3>
      <ul className="editor-list">
        {editors.map(editor => (
          <li key={editor.id} className="editor-item">
            <span>{editor.name} ({editor.email})</span>
            {editor.isOwner && <span className="owner-badge">Owner</span>}
            {isOwner && !editor.isOwner && (
              <button onClick={() => handleRemove(editor.id)} className="btn-danger-sm">Remove</button>
            )}
          </li>
        ))}
      </ul>
      {isOwner && (
        <form onSubmit={handleAdd} className="add-editor-form">
          <input
            type="email"
            placeholder="Add by email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>{loading ? 'Adding…' : 'Add'}</button>
          {error && <p className="form-error">{error}</p>}
        </form>
      )}
    </div>
  );
}
