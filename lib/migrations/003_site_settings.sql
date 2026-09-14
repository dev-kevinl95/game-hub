-- Ejecutar en Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar valores por defecto del hero
INSERT INTO site_settings (key, value) VALUES
  ('hero_title', 'Selecciona un juego'),
  ('hero_subtitle', 'Elige un título y empieza a jugar al instante, sin descargas ni instalaciones, desde tu navegador.'),
  ('hero_video_url', '')
ON CONFLICT (key) DO NOTHING;

-- Sin RLS: el acceso se controla via API routes (JWT en admin, público en settings)
ALTER TABLE site_settings DISABLE ROW LEVEL SECURITY;
