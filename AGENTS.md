<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Game Portal

Portal de juegos HTML5: galería de cards que redirigen a **plataformas externas** (itch.io, CrazyGames, Play Store) + blog + panel admin. **Next.js 16 (App Router) + TypeScript + Supabase + JWT.** Código y README en español.

## Comandos

- `npm run dev` — dev server (re-regenera este bloque AGENTS.md en cada arranque; no lo dejes en el diff sin commitear)
- `npm run build` / `npm run start` — producción
- `npm run lint` — ESLint (único check; **no hay** scripts de typecheck ni de tests). Verifica con `npx tsc --noEmit` si cambias tipos.

## Skills

- Los skills del repo viven en `.agents/skills/` + `skills-lock.json` (versión fijada) y **sí se versionan**. Usa `git-commit` para crear commits Conventional Commits ("haz un commit"). Para actualizar: `npx skills add https://github.com/github/awesome-copilot --skill git-commit`.

## Arquitectura

- **No es monorepo.** `app/` = páginas/API routes, `lib/` = capa de datos, `components/` = componentes compartidos. `supabase/schema.sql` + `lib/migrations/*.sql` = esquema/helpers (ejecutados vía SQL Editor de Supabase).
- Path alias `@/*` → raíz del repo.
- **Capa de datos (`lib/db.ts`, `lib/posts.ts`) es solo servidor.** Usa `@supabase/supabase-js` con la **service role key**. Solo consultan **PostgreSQL** (no hay Supabase Storage). No importes estos módulos desde componentes client ("use client") — rompe el build.
- El **catálogo de juegos vive en `lib/games-data.ts`** (dato local, versionado, se edita a mano; `featured` para ordenar, `slug` identificador estable y `url` enlaza a la plataforma). El home lo usa directo; los posts guardan `game_slug` (texto) y resolven título/imagen/URL/plataforma desde el catálogo. **No existe tabla `games` ni `categories` en Supabase.**
- El **hero vive en `lib/settings-data.ts`** (dato local estático: `hero_title`, `hero_subtitle`, `hero_video_url`). No se edita desde el admin ni desde la BD.
- Esquema en `supabase/schema.sql` (tabla `posts` con `game_slug`; función `sync_sequences`). `lib/migrations/006_remove_site_settings.sql` borra `site_settings`. No hay migraciones automáticas ni CLI de DB: los SQL se ejecutan a mano en Supabase.
- Autenticación admin = JWT (7 días) en `localStorage`; las rutas `/api/admin/*` exigen token válido (`verifyToken`).

## Datos y almacenamiento

- `.env` **obligatorio** (se lee al importar `lib/auth.ts` / `lib/db.ts`): `JWT_SECRET`, `ADMIN_PASSWORD`, `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` desde `.env.example`. Fallará en arranque si faltan.
- El home lee el catálogo de `lib/games-data.ts`: cards **con enlace externo** (`url` se abre en `_blank`) y badge "Jugar en <platform>". Si `url` está vacía, la card se muestra atenuada (`game-card-off`) sin enlace. No hay builds en el proyecto.
- Miniaturas y video del hero son **assets estáticos de `/public`** (no Supabase Storage): `public/images/games/*.webp` y `public/images/sitemedia/hero-video.mp4`. Se versionan en git (llamese `.gitignore` no los ignora; el resto de `public/images/` y `/public/games/` sí están ignorados).
- `.env` y la carpeta legacy `/data/` están gitignored. **No** incluyas secretos ni el `.env` en commits.

## Flujo del juego público

- `app/page.tsx`: SSR, revalida 60s. Cards = `<a href="https://...itch.io/..." target="_blank" rel="noopener noreferrer">` con badge "Jugar en <platform>" (`lib/games-data.ts`).
- `app/blog/[slug]/page.tsx`: SSG con `generateStaticParams` + ISR 60s + `generateMetadata` para SEO; el CTA del post enlaza a `game_url` con label `platformLabel(game_platform)` (`lib/games-data.ts`).
- `useSearchParams/revalidate`: no uses datos del admin en páginas estáticas.

## API

- Solo admin (JWT): `POST /api/admin/login`, `GET/POST /api/admin/posts` + `PUT/DELETE /api/admin/posts/[id]`. No hay rutas públicas.