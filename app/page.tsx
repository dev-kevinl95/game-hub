import Link from "next/link";
import Image from "next/image";
import { ProfileHeader } from "@/components/ProfileHeader";
import { HeroBanner } from "@/components/HeroBanner";
import { FeaturedPosts } from "@/components/FeaturedPosts";
import { Faq } from "@/components/Faq";
import { ContactForm } from "@/components/ContactForm";
import { FloatingCharacter } from "@/components/FloatingCharacter";
import { listGames } from "@/lib/games";
import { getSettings } from "@/lib/settings";

export const revalidate = 60;

export default async function Home() {
  const [games, settings] = await Promise.all([listGames(), getSettings()]);

  return (
    <div className="container">
      <ProfileHeader videoUrl={settings.hero_video_url} />

      <HeroBanner
        title={settings.hero_title}
        subtitle={settings.hero_subtitle}
      />

      {games.length === 0 ? (
        <p className="empty">Aún no hay juegos publicados. ¡Vuelve pronto para ver novedades!</p>
      ) : (
        <div className="games-grid">
          {games.map((game, index) => (
            <Link
              key={game.id}
              href={`/game/${game.id}`}
              className="game-card"
            >
              <div className="game-card-cover">
                {game.thumbnail_url ? (
                  <Image
                    src={game.thumbnail_url}
                    alt={game.title}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="card-image"
                    unoptimized
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                ) : (
                  <div className="game-card-placeholder">Sin imagen</div>
                )}
              </div>
              <div className="game-card-body">
                <h2 className="game-card-title">{game.title}</h2>
                <p className="game-card-meta">
                  {game.category} · {game.plays.toLocaleString()} partidas
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <FeaturedPosts />


      <Faq />
      <FloatingCharacter />

      <ContactForm />
    </div>
  );
}