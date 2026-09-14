import Link from "next/link";
import Image from "next/image";
import { listFeaturedPosts, formatPostDate } from "@/lib/posts";

export async function FeaturedPosts() {
  const posts = await listFeaturedPosts();

  if (posts.length === 0) return null;

  return (
    <div className="featured-posts-section">
      <h2 className="related-title">Del blog</h2>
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
                  sizes="(max-width: 640px) 100vw, 200px"
                  className="card-image"
                  unoptimized
                />
              ) : (
                <div className="game-card-placeholder">Sin imagen</div>
              )}
            </div>
            <div className="post-card-body">
              <time className="post-date">{formatPostDate(post.created_at)}</time>
              <h2 className="post-card-title">{post.title}</h2>
              <p className="post-card-excerpt">
                {post.excerpt || post.content.slice(0, 140) + "…"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}