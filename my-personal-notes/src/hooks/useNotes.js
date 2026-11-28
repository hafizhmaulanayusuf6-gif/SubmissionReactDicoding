import { useCallback, useEffect, useState } from 'react';
import {
  createNote,
  deleteNote,
  getNotes,
  toggleArchive,
  toggleFavorite,
  updateNote,
} from '../services/noteService';

const useNotes = (user) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyNoteIds, setBusyNoteIds] = useState(() => new Set());

  const userId = user?.id ?? null;

  const fetchNotes = useCallback(async () => {
    if (!userId) {
      setNotes([]);
      setError('');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await getNotes();
      setNotes(data);
    } catch (err) {
      setError(err.message || 'Unable to load your notes.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const setNoteBusy = (id, busy) => {
    setBusyNoteIds((prev) => {
      const next = new Set(prev);
      if (busy) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const addNote = async (payload) => {
    const created = await createNote(payload);
    setNotes((prev) => [created, ...prev]);
    return created;
  };

  const editNote = async (id, payload) => {
    setNoteBusy(id, true);
    try {
      const updated = await updateNote(id, payload);
      setNotes((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    } finally {
      setNoteBusy(id, false);
    }
  };

  const removeNote = async (id) => {
    setNoteBusy(id, true);
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((item) => item.id !== id));
    } finally {
      setNoteBusy(id, false);
    }
  };

  const onToggleFavorite = async (note) => {
    setNoteBusy(note.id, true);
    try {
      const updated = await toggleFavorite(note.id, note.isFavorite);
      setNotes((prev) => prev.map((item) => (item.id === note.id ? updated : item)));
      return updated;
    } finally {
      setNoteBusy(note.id, false);
    }
  };

  const onToggleArchive = async (note) => {
    setNoteBusy(note.id, true);
    try {
      const updated = await toggleArchive(note.id, note.archived);
      setNotes((prev) => prev.map((item) => (item.id === note.id ? updated : item)));
      return updated;
    } finally {
      setNoteBusy(note.id, false);
    }
  };

  return {
    notes,
    loading,
    error,
    busyNoteIds,
    refreshNotes: fetchNotes,
    addNote,
    editNote,
    removeNote,
    onToggleFavorite,
    onToggleArchive,
  };
};

export default useNotes;
