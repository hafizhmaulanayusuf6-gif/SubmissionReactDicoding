-- =============================================================================
-- My Personal Notes - Supabase PostgreSQL Schema & Row Level Security Setup
-- =============================================================================
-- Run this entire script in your Supabase Dashboard:
--   SQL Editor -> New query -> Paste -> Run
-- Safe to re-run (idempotent).
-- =============================================================================

-- 1. Create notes table
CREATE TABLE IF NOT EXISTS public.notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(50) NOT NULL CHECK (char_length(trim(title)) BETWEEN 1 AND 50),
  body TEXT NOT NULL CHECK (char_length(trim(body)) >= 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  archived BOOLEAN NOT NULL DEFAULT FALSE,
  is_favorite BOOLEAN NOT NULL DEFAULT FALSE,
  color VARCHAR(20) NOT NULL DEFAULT '#FFD078' CHECK (
    color IN ('#FFD078', '#FF9678', '#E5EF91', '#B58BEF', '#16C5DE', '#F4B8CB')
  )
);

-- 2. Indexes for fast per-user queries
CREATE INDEX IF NOT EXISTS idx_notes_user_created_at
  ON public.notes (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notes_user_archived
  ON public.notes (user_id, archived);

CREATE INDEX IF NOT EXISTS idx_notes_user_favorite
  ON public.notes (user_id, is_favorite)
  WHERE is_favorite = TRUE;

-- 3. Trigger function to keep updated_at current on every update
CREATE OR REPLACE FUNCTION public.handle_notes_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notes_updated_at ON public.notes;

CREATE TRIGGER trg_notes_updated_at
  BEFORE UPDATE ON public.notes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_notes_updated_at();

-- 4. Enable Row Level Security (strictly isolate each user's notes)
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Remove old policies if re-running this migration
DROP POLICY IF EXISTS "Users can view their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can create their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can update their own notes" ON public.notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON public.notes;

-- Allow authenticated users to SELECT only their own rows
CREATE POLICY "Users can view their own notes"
  ON public.notes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow authenticated users to INSERT only rows owned by themselves
CREATE POLICY "Users can create their own notes"
  ON public.notes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to UPDATE only their own rows and keep ownership
CREATE POLICY "Users can update their own notes"
  ON public.notes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to DELETE only their own rows
CREATE POLICY "Users can delete their own notes"
  ON public.notes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
