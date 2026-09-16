-- Ejecutar en Supabase Dashboard > SQL Editor
--
-- Elimina la tabla site_settings: el hero ahora es estático
-- (lib/settings-data.ts), igual que el catálogo de juegos.

DROP TABLE IF EXISTS site_settings;