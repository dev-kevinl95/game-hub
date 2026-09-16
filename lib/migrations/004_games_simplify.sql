-- Ejecutar en Supabase Dashboard > SQL Editor
--
-- Simplify el modelo de juegos: pasan a ser cards con enlace externo (itch.io).
-- Las miniaturas y el video del hero se mueven a /public (fuera de Supabase Storage).

-- Quitar campos que ya no se usan
ALTER TABLE games DROP COLUMN IF EXISTS banner_url;
ALTER TABLE games DROP COLUMN IF EXISTS plays;
ALTER TABLE games DROP COLUMN IF EXISTS rating;
DROP FUNCTION IF EXISTS increment_plays(integer);

-- Miniaturas: ahora viven en /public/images/games/<id>.jpg
-- (ajusta la extensión si guardaste otro formato)
UPDATE games
  SET thumbnail_url = '/images/games/' || id || '.jpg'
  WHERE thumbnail_url IS NOT NULL AND thumbnail_url <> '';

-- Links de itch.io (PENDIENTE: reemplazar por los URLs reales de cada juego)
UPDATE games SET game_url = 'https://tu-usuario.itch.io/tu-juego' WHERE game_url LIKE '%supabase.co%';
UPDATE games SET game_url = 'https://tu-usuario.itch.io/tu-juego' WHERE game_url LIKE '%/storage/v1/object/public/%';

-- Video del hero: ahora vive en /public/images/sitemedia/hero-video.mp4
UPDATE site_settings
  SET value = '/images/sitemedia/hero-video.mp4'
  WHERE key = 'hero_video_url' AND value IS NOT NULL AND value <> '';