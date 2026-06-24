import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { NotableType } from '../../types';
import { api, ApiClientError } from '../../services/api';

interface Props {
  notableType: NotableType;
  notableId: string;
  onCreated: () => void;
  onCancel?: () => void;
}

export function NoteEditor({ notableType, notableId, onCreated, onCancel }: Props) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: '',
  });

  async function handleSave() {
    if (!editor || editor.isEmpty) return;
    setError('');
    setLoading(true);
    try {
      await api.post('/api/notes', {
        notableType,
        notableId,
        body: JSON.stringify(editor.getJSON()),
      });
      editor.commands.clearContent();
      onCreated();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to save note');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="note-editor">
      <div className="editor-toolbar">
        <button onClick={() => editor?.chain().focus().toggleBold().run()} className={editor?.isActive('bold') ? 'active' : ''}>B</button>
        <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={editor?.isActive('italic') ? 'active' : ''}>I</button>
        <button onClick={() => editor?.chain().focus().toggleUnderline().run()} className={editor?.isActive('underline') ? 'active' : ''}>U</button>
        <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={editor?.isActive('bulletList') ? 'active' : ''}>•</button>
      </div>
      <EditorContent editor={editor} className="editor-content" />
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button onClick={handleSave} disabled={loading || !editor || editor.isEmpty}>{loading ? 'Saving…' : 'Add Note'}</button>
        {onCancel && <button onClick={onCancel} className="btn-secondary">Cancel</button>}
      </div>
    </div>
  );
}
