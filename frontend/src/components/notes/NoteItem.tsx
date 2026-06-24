import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { Note } from '../../types';
import { api, ApiClientError } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  note: Note;
  onChanged: () => void;
}

function renderBody(body: string) {
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

export function NoteItem({ note, onChanged }: Props) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const canEdit = user && (user.id === note.userId || user.role === 'admin');

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: renderBody(note.body),
    editable: editing,
  });

  async function handleSave() {
    if (!editor) return;
    setError('');
    setLoading(true);
    try {
      await api.put(`/api/notes/${note.id}`, { body: JSON.stringify(editor.getJSON()) });
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to update note');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this note?')) return;
    try {
      await api.delete(`/api/notes/${note.id}`);
      onChanged();
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : 'Failed to delete note');
    }
  }

  return (
    <div className="note-item">
      <div className="note-meta">
        <span className="note-author">{note.author?.name ?? 'Unknown'}</span>
        <span className="note-date">{new Date(note.createdAt).toLocaleString()}</span>
        {note.editedAt && <span className="note-edited">(edited {new Date(note.editedAt).toLocaleString()})</span>}
      </div>

      {editing ? (
        <>
          <div className="editor-toolbar">
            <button onClick={() => editor?.chain().focus().toggleBold().run()} className={editor?.isActive('bold') ? 'active' : ''}>B</button>
            <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={editor?.isActive('italic') ? 'active' : ''}>I</button>
            <button onClick={() => editor?.chain().focus().toggleUnderline().run()} className={editor?.isActive('underline') ? 'active' : ''}>U</button>
          </div>
          <EditorContent editor={editor} className="editor-content" />
          {error && <p className="form-error">{error}</p>}
          <div className="form-actions">
            <button onClick={handleSave} disabled={loading}>{loading ? 'Saving…' : 'Save'}</button>
            <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
          </div>
        </>
      ) : (
        <>
          <EditorContent editor={editor} className="note-body" />
          {canEdit && (
            <div className="note-actions">
              <button onClick={() => { editor?.setEditable(true); setEditing(true); }} className="btn-sm">Edit</button>
              <button onClick={handleDelete} className="btn-sm btn-danger-sm">Delete</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
