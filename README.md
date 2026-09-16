# Game Hub — Mis juegos HTML5

Página personal donde presento mis propios videojuegos, con un blog y un panel de administración privado para gestionar el contenido. Cada juego se publica en una **plataforma externa** (itch.io, CrazyGames o Play Store) y la card de la web redirige a su página para jugarlo.

## Qué encontrarás aquí

- **Galería de mis juegos** — cards con miniatura, badge de plataforma y enlace directo a cada juego (se abre en otra pestaña).
- **Sobre mí** — perfil con mis redes sociales (GitHub, LinkedIn y YouTube).
- **Blog** — artículos sobre el desarrollo de mis juegos, escritos en Markdown, con enlace al juego asociado.
- **Panel de administración privado** — solo yo (el único admin) gestiono el contenido del blog.

## Stack

- **Next.js 16 (App Router)** — SSR/SSG para SEO, API routes para el backend
- **TypeScript**
- **Supabase (PostgreSQL)** — base de datos (solo la tabla `posts`)
- **jsonwebtoken** — autenticación del panel admin (JWT)
- **react-markdown + remark-gfm** — renderizado del blog
- **CSS puro** — sin frameworks de estilos

## Estructura

```
app/
├── page.tsx              # Portada: perfil + galería pública (SSR, revalida 60s)
├── blog/                 # Índice y detalle de artículos del blog (SSG + SEO)
├── admin/page.tsx        # Panel de administración (client, requiere JWT)
└── api/admin/
    ├── login/            # POST login (devuelve JWT)
    ├── posts/            # GET/POST artículos de blog
    └── posts/[id]/       # PUT/DELETE artículos
lib/
├── games-data.ts         # Catálogo de juegos (dato local, se edita a mano)
├── settings-data.ts      # Ajustes del hero (estáticos, se editan a mano)
├── db.ts                 # Cliente Supabase (solo server)
├── posts.ts              # Capa de acceso a datos del blog (resuelve juegos desde games-data)
└── auth.ts               # JWT + login
public/
├── images/games/         # Miniaturas de las cards (assets estáticos)
└── images/sitemedia/     # Video de fondo del hero (hero-video.mp4)
components/               # Perfil, hero, FAQ, contacto, blogs destacados
```

## Puesta en marcha

1. Instalar dependencias:

```bash
npm install
```

2. Configurar las variables de entorno (copiar `.env.example` a `.env` y editar):

```bash
# .env
ADMIN_PASSWORD=tu-contraseña-secreta
JWT_SECRET=genera-uno-con-openssl-rand-hex-32
SUPABASE_URL=https://tu-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
```

3. Arrancar en desarrollo:

```bash
npm run dev
```

La web estará en `http://localhost:3000`.

## Supabase

- **Base de datos** — tablas y helpers de Postgres gestionados en tu proyecto de Supabase. Los scripts `lib/migrations/*.sql` se ejecutan a mano en el SQL Editor (no hay CLI de DB). La única tabla es `posts`; `site_settings` se eliminó (el hero es estático, ver `lib/settings-data.ts`).
- Los assets (miniaturas y video) viven en `/public` y se sirven como estáticos desde Next.js; **no se usa Supabase Storage**.
- La `SUPABASE_SERVICE_ROLE_KEY` es sensible: solo se usa en el servidor.

## Publicar un juego

El catálogo se edita a mano en `lib/games-data.ts` (no hay tabla `games` en la BD):

1. Añade una entrada con: `slug` (identificador estable), `title`, `image`, `featured`, `platform` (`"Itch.io" | "CrazyGames" | "Play Store"`) y `url` (enlace externo del juego).
2. Coloca la miniatura en `public/images/games/<archivo>.webp` y commitea.
3. Si `url` queda vacía, la card se muestra atenuada ("Próximamente") y el botón no navega.

## Blog

- Escribe artículos en **Markdown** desde `/admin`.
- Cada post puede asociarse a un juego del catálogo (por `slug`): el botón del final enlaza a su `url` con el label "Jugar en <plataforma>". Si cambias la URL en el catálogo, el blog la sigue automáticamente.
- Las páginas del blog son estáticas con SEO (`generateStaticParams` + `generateMetadata`).

## Panel de administración y seguridad

- La contraseña y la clave JWT viven **solo en el backend** (`.env`). Nunca se envían al navegador.
- El login devuelve un token JWT de 7 días que se guarda en `localStorage` y se envía en cada petición admin.
- Cualquier petición a `/api/admin/*` sin token válido devuelve `401`.
- El enlace "Admin" de la navegación solo aparece si hay sesión; el resto solo ve juegos y el blog.
- El panel permite: publicar/editar/borrar artículos del blog con su juego asociado.
- El hero (título, subtítulo y video) es fijo: se edita a mano en `lib/settings-data.ts`.

## Scripts

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run start` — servidor de producción
- `npm run lint` — ESLint