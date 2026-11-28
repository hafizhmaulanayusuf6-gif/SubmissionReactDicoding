import React from 'react';
import { Archive, Search, StickyNote } from 'lucide-react';
import { formatMonthYear } from '../utils';
import EmptyState from './common/EmptyState';
import NoteItem from './NoteItem';

const groupNotesByMonthYear = (notes) => {
  const groups = {};
  notes.forEach((note) => {
    const date = new Date(note.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!groups[key]) {
      groups[key] = {
        label: formatMonthYear(date),
        items: [],
      };
    }
    groups[key].items.push(note);
  });

  return Object.keys(groups)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => ({
      key,
      label: groups[key].label,
      items: groups[key].items,
    }));
};

function NotesList({
  notes,
  keyword,
  busyNoteIds,
  mode = 'active',
  favoritesOnly = false,
  onEdit,
  onDelete,
  onArchive,
  onFavorite,
  onCreateNote,
  onClearSearch,
  onClearFavoritesFilter,
  dataTestId = 'notes-list',
}) {
  const hasNotes = Array.isArray(notes) && notes.length > 0;
  const trimmedKeyword = (keyword ?? '').trim();

  if (!hasNotes) {
    let emptyProps;

    if (trimmedKeyword) {
      emptyProps = {
        icon: Search,
        title: 'No matching notes',
        description: `No notes matched "${trimmedKeyword}". Try another term or clear your search.`,
        actionLabel: 'Clear search',
        onAction: onClearSearch,
      };
    } else if (favoritesOnly) {
      emptyProps = {
        icon: StickyNote,
        title: 'No favorite notes yet',
        description: 'Star a note to keep important ideas easy to find.',
        actionLabel: 'Show all notes',
        onAction: onClearFavoritesFilter,
      };
    } else if (mode === 'archive') {
      emptyProps = {
        icon: Archive,
        title: 'Archive is empty',
        description: 'Notes you archive will stay safely stored here until you restore or delete them.',
      };
    } else {
      emptyProps = {
        icon: StickyNote,
        title: 'No notes yet',
        description: 'Create your first note to capture ideas, checklists, or reminders.',
        actionLabel: 'Create note',
        onAction: onCreateNote,
      };
    }

    return (
      <div className="notes-list" data-testid={dataTestId}>
        <EmptyState
          {...emptyProps}
          dataTestId={`${dataTestId}-empty`}
        />
      </div>
    );
  }

  const groups = groupNotesByMonthYear(notes);

  return (
    <div className="notes-list notes-list--grouped" data-testid={dataTestId}>
      {groups.map((group) => (
        <section key={group.key} className="notes-group" aria-label={group.label}>
          <div className="notes-group__header">
            <h2 className="notes-group__title">{group.label}</h2>
            <span className="notes-group__count">
              {group.items.length} {group.items.length === 1 ? 'note' : 'notes'}
            </span>
          </div>
          <div className="notes-group__items">
            {group.items.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                keyword={keyword}
                busy={busyNoteIds?.has(note.id)}
                onEdit={onEdit}
                onDelete={onDelete}
                onArchive={onArchive}
                onFavorite={onFavorite}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default NotesList;
