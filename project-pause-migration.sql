-- Global Project Pause / Resume status table & passcode-protected RPC
-- Run this in your Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS public.site_status (
  id INTEGER PRIMARY KEY DEFAULT 1,
  is_paused BOOLEAN NOT NULL DEFAULT false,
  pause_message TEXT NOT NULL DEFAULT 'This application is currently paused for maintenance or updates. Please check back shortly.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_status
  ADD COLUMN IF NOT EXISTS pause_message TEXT NOT NULL DEFAULT 'This application is currently paused for maintenance or updates. Please check back shortly.';

INSERT INTO public.site_status (id, is_paused, pause_message)
VALUES (1, false, 'This application is currently paused for maintenance or updates. Please check back shortly.')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_status ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read site_status" ON public.site_status;
CREATE POLICY "Public can read site_status"
  ON public.site_status FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can update site_status" ON public.site_status;
DROP POLICY IF EXISTS "Authenticated users can insert site_status" ON public.site_status;

CREATE OR REPLACE FUNCTION public.set_site_status(
  p_passcode TEXT,
  p_is_paused BOOLEAN,
  p_pause_message TEXT DEFAULT NULL
)
RETURNS public.site_status
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.site_status;
  v_msg TEXT;
BEGIN
  IF p_passcode IS DISTINCT FROM '12345678900987654321' THEN
    RAISE EXCEPTION 'Invalid passcode';
  END IF;

  v_msg := COALESCE(
    NULLIF(TRIM(p_pause_message), ''),
    'This application is currently paused for maintenance or updates. Please check back shortly.'
  );

  INSERT INTO public.site_status (id, is_paused, pause_message, updated_at)
  VALUES (1, p_is_paused, v_msg, now())
  ON CONFLICT (id) DO UPDATE
  SET is_paused = EXCLUDED.is_paused,
      pause_message = EXCLUDED.pause_message,
      updated_at = now()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_site_status(TEXT, BOOLEAN, TEXT) TO anon, authenticated;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.site_status;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;
