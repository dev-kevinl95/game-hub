import { sb } from "./db";
import { findGame, type GamePlatform } from "./games-data";

export type Post = {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  game_slug: string | null;
  featured: boolean;
  created_at: string;
};

export type PostWithGame = Post & {
  game_title: string | null;
  game_thumbnail_url: string | null;
  game_url: string | null;
  game_platform: GamePlatform | null;
};

type PostRow = {
  id: number;
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  game_slug: string | null;
  featured: boolean;
  created_at: string;
};

const selectColumns =
  "id, slug, title, content, excerpt, game_slug, featured, created_at";

function mapPost(row: PostRow): Post {
  return {
    ...row,
    game_slug: row.game_slug ?? null,
    featured: (row as Record<string, unknown>).featured === true,
  };
}

function enrich(post: Post): PostWithGame {
  const game = findGame(post.game_slug);
  return {
    ...post,
    game_title: game?.title ?? null,
    game_thumbnail_url: game?.image ?? null,
    game_url: game?.url || null,
    game_platform: game?.platform ?? null,
  };
}

export async function listPosts(): Promise<Post[]> {
  const { data } = await sb
    .from("posts")
    .select(selectColumns)
    .order("created_at", { ascending: false });
  return ((data ?? []) as PostRow[]).map(mapPost);
}

export async function listPostsWithGame(): Promise<PostWithGame[]> {
  const { data } = await sb
    .from("posts")
    .select(selectColumns)
    .order("created_at", { ascending: false });
  return ((data ?? []) as PostRow[]).map((row) => enrich(mapPost(row)));
}

export async function listFeaturedPosts(): Promise<PostWithGame[]> {
  try {
    const { data, error } = await sb
      .from("posts")
      .select(selectColumns)
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(3);
    if (error || !data) return [];
    return (data as PostRow[]).map((row) => enrich(mapPost(row)));
  } catch {
    return [];
  }
}

export async function getPostBySlug(slug: string): Promise<PostWithGame | null> {
  const { data } = await sb
    .from("posts")
    .select(selectColumns)
    .eq("slug", slug)
    .maybeSingle();
  const row = data as PostRow | null;
  return row ? enrich(mapPost(row)) : null;
}

export async function getPost(id: number): Promise<Post | null> {
  const { data } = await sb
    .from("posts")
    .select(selectColumns)
    .eq("id", id)
    .maybeSingle();
  const row = data as PostRow | null;
  return row ? mapPost(row) : null;
}

export async function createPost(data: {
  slug: string;
  title: string;
  content: string;
  excerpt: string;
  game_slug: string | null;
  featured?: boolean;
}): Promise<Post> {
  const insertData: Record<string, unknown> = {
    slug: data.slug,
    title: data.title,
    content: data.content,
    excerpt: data.excerpt,
    game_slug: data.game_slug,
  };
  if (data.featured !== undefined) insertData.featured = data.featured;

  const { data: row, error } = await sb
    .from("posts")
    .insert(insertData)
    .select(selectColumns)
    .single();
  if (error) throw error;
  return mapPost(row as PostRow);
}

export async function updatePost(
  id: number,
  data: Partial<{
    slug: string;
    title: string;
    content: string;
    excerpt: string;
    game_slug: string | null;
    featured: boolean;
  }>
): Promise<Post | null> {
  const current = await getPost(id);
  if (!current) return null;

  const updateData: Record<string, unknown> = {
    slug: data.slug ?? current.slug,
    title: data.title ?? current.title,
    content: data.content ?? current.content,
    excerpt: data.excerpt ?? current.excerpt,
    game_slug: data.game_slug ?? current.game_slug,
  };
  if (data.featured !== undefined) updateData.featured = data.featured;

  const { data: row, error } = await sb
    .from("posts")
    .update(updateData)
    .eq("id", id)
    .select(selectColumns)
    .single();
  if (error) throw error;
  return mapPost(row as PostRow);
}

export async function deletePost(id: number): Promise<boolean> {
  const { data, error } = await sb
    .from("posts")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) throw error;
  return Array.isArray(data) && data.length > 0;
}

export async function slugExists(slug: string, excludeId?: number): Promise<boolean> {
  let query = sb.from("posts").select("id").eq("slug", slug);
  if (excludeId != null) {
    query = query.neq("id", excludeId);
  }
  const { data } = await query.maybeSingle();
  return Boolean(data);
}

export function parsePostDate(createdAt: string): Date {
  if (createdAt.includes("T") || createdAt.includes("+")) {
    return new Date(createdAt);
  }
  return new Date(createdAt.replace(" ", "T") + "Z");
}

export function formatPostDate(createdAt: string): string {
  const d = parsePostDate(createdAt);
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}