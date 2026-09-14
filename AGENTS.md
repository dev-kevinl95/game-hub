<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Game Portal

Portal de juegos HTML5 (Poki/CrazyGames clone): galería pública + panel admin. **Next.js 16 (App Router) + TypeScript + Supabase + JWT.** Código y README en español.

## Comandos

- `npm run dev` — dev server (re-regenera este bloque AGENTS.md en cada arranque; no lo dejes en el diff sin commitear)
- `npm run build` / `npm run start` — producción
- `npm run lint` — ESLint (único check; **no hay** scripts de typecheck ni de tests). Verifica con `npx tsc --noEmit` si cambias tipos.

## Skills

- Los skills del repo viven en `.agents/skills/` + `skills-lock.json` (versión fijada) y **sí se versionan**. Usa `git-commit` para crear commits Conventional Commits ("haz un commit"). Para actualizar: `npx skills add https://github.com/github/awesome-copilot --skill git-commit`.

## Arquitectura

- **No es monorepo.** `app/` = páginas/API routes, `lib/` = capa de datos, `components/` = componentes compartidos. `supabase/schema.sql` + `lib/migrations/*.sql` = esquema/helpers (ejecutados vía SQL Editor de Supabase).
- Path alias `@/*` → raíz del repo.
- **Capa de datos (`lib/db.ts`, `lib/games.ts`, `lib/posts.ts`, `lib/storage.ts`) es solo servidor.** Usa `@supabase/supabase-js` con la **service role key** (data/DB y Storage se gestionan vía service role). `lib/storage.ts` usa `fs`/`adm-zip` solo para descomprimir zips en temp y subirlos a Supabase Storage. No importes estos módulos desde componentes client ("use client") — rompe el build.
- Esquema en `supabase/schema.sql` (tablas `categories`, `games`, `posts`; función `increment_plays`, `sync_sequences`) y `site_settings` en `lib/migrations/003_site_settings.sql`. No hay migraciones automáticas ni CLI de DB: los SQL se ejecutan a mano en Supabase.
- Autenticación admin = JWT (7 días) en `localStorage`; las rutas `/api/admin/*` exigen token válido (`verifyToken`).

## Datos y almacenamiento

- `.env` **obligatorio** (se lee al importar `lib/auth.ts` / `lib/db.ts`): `JWT_SECRET`, `ADMIN_PASSWORD`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` desde `.env.example`. Fallará en arranque si faltan.
- Subir juego = `.zip` con `index.html` en la raíz o en una única subcarpeta (exports de Unity/Construct/Godot). El cliente sube el zip vía URL firmada (`zips/`) y el server lo descomprime y sube a Supabase Storage **bucket `games/`**. Las imágenes requieren JPG/PNG/WebP/GIF (bucket `images/`); el video del hero va al bucket `site-media/`.
- `.env` y la carpeta legacy `/data/` están gitignored. **No** incluyas la media de Supabase ni el `.env` en commits.
- Al borrar un juego, elimina su carpeta y sus imágenes en Storage (`removeGameFolder` / `removeGameImages`) — no solo el row.

## Flujo del juego público

- `app/page.tsx`: SSR, revalida 60s. `app/game/[id]/page.tsx`: SSG con `generateStaticParams` + ISR 60s + `generateMetadata` para SEO.
- `useSearchParams/revalidate`: no uses datos del admin en páginas estáticas.

## API

- Públicas: `GET /api/games`, `GET /api/games/[id]`, `POST /api/games/[id]` (incrementar plays), `GET /api/settings`, `GET /api/play/[folder]/[...file]` (proxy de assets con Content-Type correcto).
- Admin (JWT): `POST /api/admin/login`, `POST /api/admin/uploads` (URL firmada para el zip), `POST /api/admin/games` (multipart), `PUT/DELETE /api/admin/games/[id]`, `GET/POST /api/admin/categories`, `GET/POST /api/admin/posts` + `PUT/DELETE /api/admin/posts/[id]`, `PUT /api/admin/settings` (hero: título, subtítulo y video — **no reescribir la lógica del video**).