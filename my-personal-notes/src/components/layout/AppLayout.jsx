import React, { useCallback, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import useNotes from '../../hooks/useNotes';
import NoteSearch from '../NoteSearch';
import NoteEditor from '../NoteEditor';
import ConfirmDialog from '../common/ConfirmDialog';
import ToastContainer from '../common/ToastContainer';
import Sidebar from './Sidebar';
import MobileNavigation from './MobileNavigation';

function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const {
    notes,
    loading,
    error,
    busyNoteIds,
    refreshNotes,
    addNote,
    editNote,
    removeNote,
    onToggleFavorite,
    onToggleArchive,
  } = useNotes(user);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [editorState, setEditorState] = useState({ open: false, note: null });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toasts, setToasts] = useState([]);

  const pushToast = useCallback((message, variant = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleOpenCreate = () => {
    setEditorState({ open: true, note: null });
  };

  const handleOpenEdit = (note) => {
    setEditorState({ open: true, note });
  };

  const handleCloseEditor = () => {
    setEditorState({ open: false, note: null });
  };

  const handleSaveNote = async (payload) => {
    if (editorState.note) {
      await editNote(editorState.note.id, payload);
      pushToast('Note updated.');
    } else {
      await addNote(payload);
      pushToast('Note created.');
    }
    handleCloseEditor();
  };

  const handleRequestDelete = (note) => {
    setDeleteTarget(note);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await removeNote(deleteTarget.id);
      pushToast('Note deleted.');
      setDeleteTarget(null);
    } catch (err) {
      pushToast(err.message || 'Could not delete note.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleFavorite = async (note) => {
    try {
      const updated = await onToggleFavorite(note);
      pushToast(updated.isFavorite ? 'Added to favorites.' : 'Removed from favorites.');
    } catch (err) {
      pushToast(err.message || 'Could not update favorite.', 'error');
    }
  };

  const handleArchive = async (note) => {
    try {
      const updated = await onToggleArchive(note);
      pushToast(updated.archived ? 'Note moved to archive.' : 'Note restored to notes.');
    } catch (err) {
      pushToast(err.message || 'Could not update archive status.', 'error');
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (err) {
      pushToast(err.message || 'Failed to sign out.', 'error');
      setLoggingOut(false);
    }
  };

  const outletContext = {
    notes,
    loading,
    error,
    busyNoteIds,
    searchKeyword,
    onClearSearch: () => setSearchKeyword(''),
    onRefresh: refreshNotes,
    onCreateNote: handleOpenCreate,
    onEditNote: handleOpenEdit,
    onDeleteNote: handleRequestDelete,
    onToggleFavorite: handleFavorite,
    onToggleArchive: handleArchive,
  };

  return (
    <div className="app-canvas">
      <a href="#main-content" className="skip-link">
        Skip to notes
      </a>

      <div className="app-workspace" data-testid="note-app">
        <Sidebar
          userEmail={user?.email}
          onCreateNote={handleOpenCreate}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        <MobileNavigation
          userEmail={user?.email}
          onCreateNote={handleOpenCreate}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        <main id="main-content" className="app-main" data-testid="note-app-body">
          <div className="app-topbar" data-testid="note-app-header">
            <NoteSearch keyword={searchKeyword} onSearch={setSearchKeyword} />
          </div>

          <Outlet context={outletContext} />
        </main>
      </div>

      <NoteEditor
        open={editorState.open}
        initialNote={editorState.note}
        onSave={handleSaveNote}
        onClose={handleCloseEditor}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete note?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete note"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default AppLayout;
