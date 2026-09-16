"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { games as catalog } from "@/lib/games-data";

type Post = {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  game_slug: string | null;
  featured: boolean;
  created_at: string;
};

type EditingPost = {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  gameSlug: string;
  featured: boolean;
};

type HeroSettings = {
  hero_title: string;
  hero_subtitle: string;
  hero_video_url: string;
};

const TOKEN_KEY = "gamePortalToken";
const TOKEN_EVENT = "gamePortalTokenChange";

function subscribeToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(TOKEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(TOKEN_EVENT, callback);
  };
}

function getTokenSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function notifyTokenChange() {
  window.dispatchEvent(new Event(TOKEN_EVENT));
}

export default function AdminPage() {
  const token = useSyncExternalStore(
    subscribeToken,
    getTokenSnapshot,
    () => null
  );
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [posts, setPosts] = useState<Post[]>([]);
  const [postSlug, setPostSlug] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postGameSlug, setPostGameSlug] = useState("");
  const [postFeatured, setPostFeatured] = useState(false);
  const [editingPost, setEditingPost] = useState<EditingPost | null>(null);
  const [showDeletePost, setShowDeletePost] = useState<Post | null>(null);

  const [heroSettings, setHeroSettings] = useState<HeroSettings>({
    hero_title: "",
    hero_subtitle: "",
    hero_video_url: "",
  });
  const [heroSaving, setHeroSaving] = useState(false);

  const loadPosts = useCallback(async (authToken: string) => {
    const res = await fetch("/api/admin/posts", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      const data = await res.json();
      setPosts(
        (data.posts ?? []).map((p: Post) => ({
          ...p,
          game_slug: p.game_slug ?? null,
        }))
      );
    }
  }, []);

  const loadHeroSettings = useCallback(async () => {
    const res = await fetch("/api/settings");
    if (res.ok) {
      const data = await res.json();
      setHeroSettings(data);
    }
  }, []);

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadPosts(token);
      loadHeroSettings();
    }
  }, [token, loadPosts, loadHeroSettings]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError("Contraseña incorrecta");
      return;
    }
    const { token: newToken } = await res.json();
    localStorage.setItem(TOKEN_KEY, newToken);
    notifyTokenChange();
    setPassword("");
    loadPosts(newToken);
    loadHeroSettings();
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    notifyTokenChange();
    setPosts([]);
  }

  async function handleSaveHero(e: React.FormEvent) {
    e.preventDefault();
    setHeroSaving(true);
    setStatus(null);
    setError(null);

    try {
      const form = new FormData();
      form.append("hero_title", heroSettings.hero_title);
      form.append("hero_subtitle", heroSettings.hero_subtitle);
      form.append("hero_video_url", heroSettings.hero_video_url);

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Error al guardar el hero");
        return;
      }

      const data = await res.json();
      setHeroSettings(data.settings);
      setStatus("Hero guardado correctamente");
    } catch {
      setError("Error de red al guardar el hero");
    } finally {
      setHeroSaving(false);
    }
  }

  function resetPostForm() {
    setPostSlug("");
    setPostTitle("");
    setPostContent("");
    setPostExcerpt("");
    setPostGameSlug("");
    setPostFeatured(false);
    setEditingPost(null);
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    setError(null);

    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        slug: postSlug.trim(),
        title: postTitle.trim(),
        content: postContent,
        excerpt: postExcerpt.trim(),
        game_slug: postGameSlug || null,
        featured: postFeatured,
      }),
    });

    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Error al crear el post");
      return;
    }
    setStatus("Artículo creado correctamente");
    resetPostForm();
    loadPosts(token!);
  }

  function startEditPost(post: Post) {
    setEditingPost({
      id: post.id,
      slug: post.slug,
      title: post.title,
      content: post.content,
      excerpt: post.excerpt,
      gameSlug: post.game_slug ?? "",
      featured: post.featured ?? false,
    });
    setStatus(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleEditPost(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPost) return;
    setBusy(true);
    setStatus(null);
    setError(null);

    const res = await fetch(`/api/admin/posts/${editingPost.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        slug: editingPost.slug.trim(),
        title: editingPost.title.trim(),
        content: editingPost.content,
        excerpt: editingPost.excerpt.trim(),
        game_slug: editingPost.gameSlug || null,
        featured: editingPost.featured,
      }),
    });

    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Error al editar el post");
      return;
    }
    setStatus("Cambios guardados");
    resetPostForm();
    loadPosts(token!);
  }

  async function confirmDeletePost() {
    if (!showDeletePost) return;
    const res = await fetch(`/api/admin/posts/${showDeletePost.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setShowDeletePost(null);
      setStatus("Artículo eliminado");
      loadPosts(token!);
    }
  }

  if (!token) {
    return (
      <div className="container login-wrap">
        <h1 className="login-title">Panel de administración</h1>
        <form onSubmit={handleLogin} className="form-card login-card">
          <div className="form-field">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-input"
              autoFocus
            />
          </div>
          {loginError && <p className="alert alert-error">{loginError}</p>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary login-btn">
              Entrar
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="admin-header">
        <h1 className="admin-title">Panel de administración</h1>
        <button onClick={handleLogout} className="btn btn-secondary">
          Cerrar sesión
        </button>
      </div>

      {status && <p className="alert alert-success">{status}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <div className="section-card">
        <h2 className="section-title">Hero Banner</h2>
        <form onSubmit={handleSaveHero}>
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Título del hero</label>
              <input
                value={heroSettings.hero_title}
                onChange={(e) =>
                  setHeroSettings({ ...heroSettings, hero_title: e.target.value })
                }
                className="text-input"
              />
            </div>
            <div className="form-field">
              <label className="form-label">Subtítulo del hero</label>
              <input
                value={heroSettings.hero_subtitle}
                onChange={(e) =>
                  setHeroSettings({
                    ...heroSettings,
                    hero_subtitle: e.target.value,
                  })
                }
                className="text-input"
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Video de fondo (ruta o URL)</label>
            <input
              value={heroSettings.hero_video_url}
              onChange={(e) =>
                setHeroSettings({
                  ...heroSettings,
                  hero_video_url: e.target.value,
                })
              }
              placeholder="/images/sitemedia/hero-video.mp4"
              className="text-input"
            />
            <span className="form-hint">
              Archivo dentro de /public (ej: /images/sitemedia/hero-video.mp4) o URL externa.
            </span>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={heroSaving} className="btn btn-primary">
              {heroSaving ? "Guardando..." : "Guardar hero"}
            </button>
          </div>
        </form>
      </div>

      <div className="section-card">
        <h2 className="section-title">
          {editingPost ? `Editando post: ${editingPost.title}` : "Nuevo artículo de blog"}
        </h2>
        <form
          onSubmit={editingPost ? handleEditPost : handleCreatePost}
          className="post-form"
        >
          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Título *</label>
              <input
                value={editingPost ? editingPost.title : postTitle}
                onChange={(e) =>
                  editingPost
                    ? setEditingPost({ ...editingPost, title: e.target.value })
                    : setPostTitle(e.target.value)
                }
                className="text-input"
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Slug *</label>
              <input
                value={editingPost ? editingPost.slug : postSlug}
                onChange={(e) =>
                  editingPost
                    ? setEditingPost({ ...editingPost, slug: e.target.value })
                    : setPostSlug(e.target.value)
                }
                placeholder="mi-juego-2d"
                className="text-input"
                required
              />
              <span className="form-hint">
                Solo minúsculas, números y guiones. Se usa en /blog/&lt;slug&gt;
              </span>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label className="form-label">Extracto</label>
              <input
                value={editingPost ? editingPost.excerpt : postExcerpt}
                onChange={(e) =>
                  editingPost
                    ? setEditingPost({ ...editingPost, excerpt: e.target.value })
                    : setPostExcerpt(e.target.value)
                }
                className="text-input"
              />
            </div>
            <div className="form-field">
              <label className="form-label">Juego asociado</label>
              <select
                value={editingPost ? editingPost.gameSlug : postGameSlug}
                onChange={(e) =>
                  editingPost
                    ? setEditingPost({ ...editingPost, gameSlug: e.target.value })
                    : setPostGameSlug(e.target.value)
                }
                className="select"
              >
                <option value="">Sin juego (post independiente)</option>
                {catalog.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.title}
                  </option>
                ))}
              </select>
              <span className="form-hint">
                El botón &quot;Jugar&quot; tomará la URL del juego desde el catálogo.
              </span>
            </div>
          </div>

          <div className="form-field">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={editingPost ? editingPost.featured : postFeatured}
                onChange={(e) =>
                  editingPost
                    ? setEditingPost({ ...editingPost, featured: e.target.checked })
                    : setPostFeatured(e.target.checked)
                }
                className="checkbox-input"
              />
              <span>Marcar como destacado</span>
            </label>
            <span className="form-hint">Aparecerá en la sección de blogs destacados del inicio (máximo 3)</span>
          </div>

          <div className="form-field">
            <label className="form-label">Contenido (Markdown) *</label>
            <textarea
              value={editingPost ? editingPost.content : postContent}
              onChange={(e) =>
                editingPost
                  ? setEditingPost({ ...editingPost, content: e.target.value })
                  : setPostContent(e.target.value)
              }
              className="textarea textarea-lg"
              required
            />
          </div>

          <div className="form-actions">
            <button type="submit" disabled={busy} className="btn btn-primary">
              {busy ? "Guardando..." : editingPost ? "Guardar cambios" : "Publicar artículo"}
            </button>
            {editingPost && (
              <button
                type="button"
                onClick={resetPostForm}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="section-card">
        <h2 className="section-title">Blog ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="empty">No hay artículos.</p>
        ) : (
          <ul className="game-list">
            {posts.map((post) => (
              <li key={post.id} className="game-item">
                <div className="game-item-info">
                  <p className="game-item-title">
                    {post.title}
                    {post.featured && (
                      <span className="featured-badge">Destacado</span>
                    )}
                  </p>
                  <p className="game-item-meta">
                    /blog/{post.slug} ·{" "}
                    {post.game_slug
                      ? catalog.find((g) => g.slug === post.game_slug)?.title ?? "juego"
                      : "independiente"}
                  </p>
                </div>
                <div className="game-item-actions">
                  <button
                    onClick={() => startEditPost(post)}
                    className="btn btn-ghost"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setShowDeletePost(post)}
                    className="btn btn-ghost btn-ghost-danger"
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showDeletePost && (
        <div className="modal-overlay">
          <div className="modal">
            <h3 className="modal-title">
              ¿Borrar &quot;{showDeletePost.title}&quot;?
            </h3>
            <p className="modal-text">
              Se eliminará el artículo del blog. Esta acción no se puede
              deshacer.
            </p>
            <div className="modal-actions">
              <button
                onClick={confirmDeletePost}
                className="btn btn-danger"
              >
                Borrar
              </button>
              <button
                onClick={() => setShowDeletePost(null)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}