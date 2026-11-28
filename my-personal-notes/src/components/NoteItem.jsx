import React from 'react';
import { sanitizeNoteColor, showFormattedDate } from '../utils';
import NoteActionButton from './NoteActionButton';

const highlightText = (text, keyword) => {
  const trimmed = (keyword ?? '').trim();
  if (!trimmed) return text;

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = String(text).split(regex);
  const lowerKeyword = trimmed.toLowerCase();

  return parts.map((part, index) => (
    part.toLowerCase() === lowerKeyword
      ? <mark key={index}>{part}</mark>
      : part
  ));
};

function NoteItem({
  note,
  keyword,
  busy = false,
  onEdit,
  onDelete,
  onArchive,
  onFavorite,
}) {
  const cardColor = sanitizeNoteColor(note.color);

  return (
    <article
      className="note-item"
      style={{ backgroundColor: cardColor }}
      data-testid="note-item"
      data-note-id={note?.id}
    >
      <div className="note-item__header">
        <div className="note-item__content" data-testid="note-item-content">
          <h3 className="note-item__title" data-testid="note-item-title">
            {highlightText(note.title, keyword)}
          </h3>
          <p className="note-item__body" data-testid="note-item-body">
            {highlightText(note.body, keyword)}
          </p>
        </div>

        <NoteActionButton
          variant="favorite"
          active={Boolean(note.isFavorite)}
          disabled={busy}
          onClick={() => onFavorite(note)}
          dataTestId="note-item-favorite-button"
        />
      </div>

      <div className="note-item__footer">
        <time
          className="note-item__date"
          dateTime={note.createdAt}
          data-testid="note-item-date"
        >
          {showFormattedDate(note.createdAt)}
        </time>

        <div className="note-item__action" data-testid="note-item-action">
          <NoteActionButton
            variant={note.archived ? 'unarchive' : 'archive'}
            disabled={busy}
            onClick={() => onArchive(note)}
            dataTestId="note-item-archive-button"
          />
          <NoteActionButton
            variant="delete"
            disabled={busy}
            onClick={() => onDelete(note)}
            dataTestId="note-item-delete-button"
          />
          <NoteActionButton
            variant="edit"
            disabled={busy}
            onClick={() => onEdit(note)}
            dataTestId="note-item-edit-button"
          />
        </div>
      </div>
    </article>
  );
}

export default NoteItem;
