-- Ejecutar en Supabase Dashboard > SQL Editor
--
-- Elimina las tablas `games` y `categories`: el catálogo de juegos vive ahora
-- en lib/games-data.ts. Los posts referencian al catálogo por game_slug (texto).

-- 1) Desacoplar posts de games
ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_game_id_fkey;

ALTER TABLE posts ADD COLUMN IF NOT EXISTS game_slug TEXT;

-- 2) Mapear cada post a su slug del catálogo local según el título del juego
-- en la tabla games. Si un título no coincide, el post queda sin juego (game_slug NULL).
UPDATE posts p
SET game_slug = CASE g.title
  WHEN 'Knight Survival' THEN 'knight-survival'
  WHEN 'Code Jump' THEN 'code-jump'
  WHEN 'Kitty Cupcake Merge' THEN 'kitty-cupcake-merge'
  WHEN 'Slime Flash!' THEN 'slime-flash'
  WHEN 'My Cupcake Clicker' THEN 'my-cupcake-clicker'
  WHEN 'Shooter Rooms' THEN 'shooter-rooms'
  WHEN 'Space Guardian' THEN 'space-guardian'
  WHEN 'Merge Hero Battle' THEN 'merge-hero-battle'
END
FROM games g
WHERE p.game_id = g.id AND p.game_id IS NOT NULL;

ALTER TABLE posts DROP COLUMN IF EXISTS game_id;

-- 3) Eliminar tablas que ya no se usan
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS categories;

-- 4) sync_sequences solo para posts
DROP FUNCTION IF EXISTS sync_sequences();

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