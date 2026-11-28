import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AlertCircle, Star } from 'lucide-react';
import NotesList from '../components/NotesList';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

function NotesPage() {
  const {
    notes,
    loading,
    error,
    busyNoteIds,
    searchKeyword,
    onClearSearch,
    onRefresh,
    onCreateNote,
    onEditNote,
    onDeleteNote,
    onToggleFavorite,
    onToggleArchive,
  } = useOutletContext();

  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const activeNotes = useMemo(() => {
    const query = searchKeyword.trim().toLowerCase();
    return notes
      .filter((note) => !note.archived)
      .filter((note) => (!favoritesOnly || note.isFavorite))
      .filter((note) => (
        !query
        || note.title.toLowerCase().includes(query)
        || note.body.toLowerCase().includes(query)
      ))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes, searchKeyword, favoritesOnly]);

  const totalActiveCount = useMemo(
    () => notes.filter((note) => !note.archived).length,
    [notes],
  );

  return (
    <section aria-labelledby="active-notes-title" data-testid="active-notes-section">
      <div className="page-header">
        <div>
          <h1 id="active-notes-title" className="page-title">
            Notes
          </h1>
        </div>

        <div className="page-controls">
          {!loading && !error && totalActiveCount > 0 && (
            <button
              type="button"
              className={`filter-chip ${favoritesOnly ? 'filter-chip--active' : ''}`}
              onClick={() => setFavoritesOnly((prev) => !prev)}
              aria-pressed={favoritesOnly}
              data-testid="favorites-filter-button"
            >
              <Star
                size={15}
                strokeWidth={2}
                fill={favoritesOnly ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>Favorites</span>
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading your notes..." />}

      {!loading && error && (
        <EmptyState
          icon={AlertCircle}
          title="Could not load notes"
          description={error}
          actionLabel="Try again"
          onAction={onRefresh}
        />
      )}

      {!loading && !error && (
        <NotesList
          notes={activeNotes}
          keyword={searchKeyword}
          busyNoteIds={busyNoteIds}
          mode="active"
          favoritesOnly={favoritesOnly}
          onEdit={onEditNote}
          onDelete={onDeleteNote}
          onArchive={onToggleArchive}
          onFavorite={onToggleFavorite}
          onCreateNote={onCreateNote}
          onClearSearch={onClearSearch}
          onClearFavoritesFilter={() => setFavoritesOnly(false)}
          dataTestId="active-notes-list"
        />
      )}
    </section>
  );
}

export default NotesPage;
