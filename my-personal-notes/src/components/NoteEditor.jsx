import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { DEFAULT_NOTE_COLOR, sanitizeNoteColor } from '../utils';
import NoteColorPicker from './NoteColorPicker';

const TITLE_MAX_LENGTH = 50;
const BODY_MIN_LENGTH = 10;

function NoteEditor({ open, initialNote = null, onSave, onClose }) {
  const isEditing = Boolean(initialNote);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState(DEFAULT_NOTE_COLOR);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setTitle(initialNote?.title ?? '');
    setBody(initialNote?.body ?? '');
    setColor(sanitizeNoteColor(initialNote?.color));
    setError('');
    setSaving(false);

    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
  }, [open, initialNote]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const remainingChars = TITLE_MAX_LENGTH - title.length;

  const handleTitleChange = (event) => {
    const nextValue = event.target.value;
    setTitle(nextValue.length <= TITLE_MAX_LENGTH ? nextValue : nextValue.slice(0, TITLE_MAX_LENGTH));
    if (error) setError('');
  };

  const handleBodyChange = (event) => {
    setBody(event.target.value);
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!trimmedTitle) {
      setError('Please enter a title for your note.');
      return;
    }
    if (trimmedBody.length < BODY_MIN_LENGTH) {
      setError('Note content must be at least 10 characters.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        title: trimmedTitle,
        body: trimmedBody,
        color,
      });
    } catch (err) {
      setError(err.message || 'Could not save your note. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        className="modal-panel note-input"
        role="dialog"
        aria-modal="true"
        aria-labelledby="note-editor-title"
        data-testid="note-input"
      >
        <div className="modal-header">
          <h2 id="note-editor-title" className="modal-title">
            {isEditing ? 'Edit note' : 'New note'}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close note editor"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div
            className="note-input__feedback note-input__feedback--error"
            role="alert"
            data-testid="note-input-error"
          >
            <AlertCircle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit} data-testid="note-input-form" noValidate>
          <div className="form-field">
            <div className="form-field__header">
              <label className="form-label" htmlFor="note-editor-title-input">
                Title
              </label>
              <p
                className={`note-input__title__char-limit ${
                  remainingChars < 10 ? 'note-input__title__char-limit--warn' : ''
                }`}
                data-testid="note-input-title-remaining"
              >
                {remainingChars} characters left
              </p>
            </div>
            <input
              ref={titleInputRef}
              id="note-editor-title-input"
              className="form-input note-input__title"
              type="text"
              placeholder="Write a clear title..."
              value={title}
              onChange={handleTitleChange}
              maxLength={TITLE_MAX_LENGTH}
              disabled={saving}
              required
              data-testid="note-input-title-field"
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="note-editor-body-input">
              Note
            </label>
            <textarea
              id="note-editor-body-input"
              className="form-textarea note-input__body"
              placeholder="Capture your thoughts (at least 10 characters)..."
              value={body}
              onChange={handleBodyChange}
              disabled={saving}
              required
              data-testid="note-input-body-field"
            />
          </div>

          <div className="form-field">
            <span className="form-label">Card color</span>
            <NoteColorPicker value={color} onChange={setColor} disabled={saving} />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={saving}
              data-testid="note-input-submit-button"
            >
              {saving ? 'Saving...' : (isEditing ? 'Save changes' : 'Create note')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NoteEditor;
