import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import NotesList from '../components/NotesList';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';

function ArchivePage() {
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

  const archivedNotes = useMemo(() => {
    const query = searchKeyword.trim().toLowerCase();
    return notes
      .filter((note) => note.archived)
      .filter((note) => (
        !query
        || note.title.toLowerCase().includes(query)
        || note.body.toLowerCase().includes(query)
      ))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes, searchKeyword]);

  return (
    <section aria-labelledby="archived-notes-title" data-testid="archived-notes-section">
      <div className="page-header">
        <h1 id="archived-notes-title" className="page-title">
          Archive
        </h1>
      </div>

      {loading && <LoadingState label="Loading archived notes..." />}

      {!loading && error && (
        <EmptyState
          icon={AlertCircle}
          title="Could not load archived notes"
          description={error}
          actionLabel="Try again"
          onAction={onRefresh}
        />
      )}

      {!loading && !error && (
        <NotesList
          notes={archivedNotes}
          keyword={searchKeyword}
          busyNoteIds={busyNoteIds}
          mode="archive"
          onEdit={onEditNote}
          onDelete={onDeleteNote}
          onArchive={onToggleArchive}
          onFavorite={onToggleFavorite}
          onCreateNote={onCreateNote}
          onClearSearch={onClearSearch}
          dataTestId="archived-notes-list"
        />
      )}
    </section>
  );
}

export default ArchivePage;
