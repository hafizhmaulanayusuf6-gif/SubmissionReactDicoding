import { requireSupabase } from '../lib/supabase';
import { DEFAULT_NOTE_COLOR, sanitizeNoteColor } from '../utils';

const NOTES_TABLE = 'notes';

const mapNoteFromDb = (row) => ({
  id: row.id,
  userId: row.user_id,
  title: row.title,
  body: row.body,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  archived: Boolean(row.archived),
  isFavorite: Boolean(row.is_favorite),
  color: sanitizeNoteColor(row.color),
});

const validateNotePayload = ({ title, body }) => {
  const cleanTitle = (title ?? '').trim();
  const cleanBody = (body ?? '').trim();

  if (!cleanTitle) {
    throw new Error('Title is required.');
  }
  if (cleanTitle.length > 50) {
    throw new Error('Title must be 50 characters or fewer.');
  }
  if (cleanBody.length < 10) {
    throw new Error('Note content must be at least 10 characters.');
  }

  return { cleanTitle, cleanBody };
};

const getAuthenticatedUserId = async (client) => {
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) {
    throw new Error('Your session has expired. Please sign in again.');
  }
  return data.user.id;
};

const getNotes = async () => {
  const client = requireSupabase();
  const { data, error } = await client
    .from(NOTES_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Failed to load notes.');
  }

  return (data ?? []).map(mapNoteFromDb);
};

const createNote = async ({ title, body, color = DEFAULT_NOTE_COLOR }) => {
  const client = requireSupabase();
  const { cleanTitle, cleanBody } = validateNotePayload({ title, body });
  const userId = await getAuthenticatedUserId(client);

  const { data, error } = await client
    .from(NOTES_TABLE)
    .insert({
      'user_id': userId,
      title: cleanTitle,
      body: cleanBody,
      color: sanitizeNoteColor(color),
      archived: false,
      'is_favorite': false,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to create note.');
  }

  return mapNoteFromDb(data);
};

const updateNote = async (id, { title, body, color }) => {
  const client = requireSupabase();
  const { cleanTitle, cleanBody } = validateNotePayload({ title, body });

  const { data, error } = await client
    .from(NOTES_TABLE)
    .update({
      title: cleanTitle,
      body: cleanBody,
      color: sanitizeNoteColor(color),
      'updated_at': new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update note.');
  }

  return mapNoteFromDb(data);
};

const deleteNote = async (id) => {
  const client = requireSupabase();
  const { error } = await client
    .from(NOTES_TABLE)
    .delete()
    .eq('id', id);

  if (error) {
    throw new Error(error.message || 'Failed to delete note.');
  }
};

const toggleFavorite = async (id, isFavorite) => {
  const client = requireSupabase();
  const { data, error } = await client
    .from(NOTES_TABLE)
    .update({
      'is_favorite': !isFavorite,
      'updated_at': new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update favorite status.');
  }

  return mapNoteFromDb(data);
};

const toggleArchive = async (id, archived) => {
  const client = requireSupabase();
  const { data, error } = await client
    .from(NOTES_TABLE)
    .update({
      archived: !archived,
      'updated_at': new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update archive status.');
  }

  return mapNoteFromDb(data);
};

const restoreNote = async (id) => toggleArchive(id, true);

export {
  mapNoteFromDb,
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  toggleFavorite,
  toggleArchive,
  restoreNote,
};
