CREATE TABLE IF NOT EXISTS posts (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  excerpt TEXT NOT NULL DEFAULT '',
  game_slug TEXT,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION sync_sequences()
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  PERFORM setval(pg_get_serial_sequence('public.posts', 'id'), GREATEST(COALESCE(MAX(id), 1), 1)) FROM public.posts;
END;
$$;

GRANT ALL ON TABLE public.posts TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;