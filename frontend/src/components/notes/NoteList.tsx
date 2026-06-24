import { useEffect, useState } from 'react';
import { Note, NotableType } from '../../types';
import { api, ApiClientError } from '../../services/api';
import { NoteItem } from './NoteItem';
import { NoteEditor } from './NoteEditor';

interface Props {
  notableType: NotableType;
  notableId: string;
  onCountChange?: (count: number) => void;
}

export function NoteList({ notableType, notableId, onCountChange }: Props) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [error, setError] = useState('');
  const [showEditor, setShowEditor] = useState(false);

  async function load() {
    try {
      const data = await api.get<Note[]>(`/api/notes?notableType=${notableType}&notableId=${notableId}`);
      setNotes(data);
      onCountChange?.(data.length);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load notes');
    }
  }

  useEffect(() => { load(); }, [notableType, notableId]);

  return (
    <div className="note-list">
      {error && <p className="form-error">{error}</p>}
      {notes.map(note => (
        <NoteItem key={note.id} note={note} onChanged={load} />
      ))}
      {showEditor ? (
        <NoteEditor
          notableType={notableType}
          notableId={notableId}
          onCreated={() => { setShowEditor(false); load(); }}
          onCancel={() => setShowEditor(false)}
        />
      ) : (
        <button onClick={() => setShowEditor(true)} className="btn-secondary add-note-btn">+ Add Note</button>
      )}
    </div>
  );
}
