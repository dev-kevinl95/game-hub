import Link from "next/link";
import Image from "next/image";
import { listFeaturedPosts, formatPostDate } from "@/lib/posts";

export async function FeaturedPosts() {
  let posts;
  try {
    posts = await listFeaturedPosts();
  } catch {
    return null;
  }

  if (!posts || posts.length === 0) return null;

  return (
    <section className="featured-posts-section">
      <h2 className="featured-posts-title">Blogs destacados</h2>
      <div className="posts-grid">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="post-card"
          >
            <div className="post-card-cover">
              {post.game_thumbnail_url ? (
                <Image
                  src={post.game_thumbnail_url}
                  alt={post.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="card-image"
                  unoptimized
                  loading="lazy"
                />
              ) : (
                <div className="game-card-placeholder">Sin imagen</div>
              )}
            </div>
            <div className="post-card-body">
              <time className="post-date">{formatPostDate(post.created_at)}</time>
              <h3 className="post-card-title">{post.title}</h3>
              <p className="post-card-excerpt">
                {post.excerpt || post.content.slice(0, 140) + "…"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
