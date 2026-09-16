import Image from "next/image";
import { ProfileHeader } from "@/components/ProfileHeader";
import { HeroBanner } from "@/components/HeroBanner";
import { FeaturedPosts } from "@/components/FeaturedPosts";
import { Faq } from "@/components/Faq";
import { ContactForm } from "@/components/ContactForm";
import { FloatingCharacter } from "@/components/FloatingCharacter";
import { listLocalGames, platformLabel, type Game } from "@/lib/games-data";
import { getSettings } from "@/lib/settings";

export const revalidate = 60;

function GameCardArt({ game, eager }: { game: Game; eager: boolean }) {
  return (
    <>
      <div className="game-card-cover">
        {game.image ? (
          <Image
            src={game.image}
            alt={game.title}
            fill
            sizes="(max-width: 640px) 50vw, 25vw"
            className="card-image"
            unoptimized
            loading={eager ? "eager" : "lazy"}
          />
        ) : (
          <div className="game-card-placeholder">Sin imagen</div>
        )}
        <span
          className={game.url ? "game-card-badge" : "game-card-badge game-card-badge-off"}
        >
          {game.url ? platformLabel(game.platform) : "Próximamente"}
        </span>
      </div>
      <div className="game-card-body">
        <h2 className="game-card-title">{game.title}</h2>
        <span className="game-card-category">{game.category}</span>
      </div>
    </>
  );
}

export default async function Home() {
  const settings = await getSettings();
  const games = listLocalGames();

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
          {games.map((game, index) =>
            game.url ? (
              <a
                key={game.id}
                href={game.url}
                target="_blank"
                rel="noopener noreferrer"
                className="game-card"
              >
                <GameCardArt game={game} eager={index === 0} />
              </a>
            ) : (
              <div
                key={game.id}
                className="game-card game-card-off"
                aria-disabled="true"
                title="Próximamente"
              >
                <GameCardArt game={game} eager={index === 0} />
              </div>
            )
          )}
        </div>
      )}

      <FeaturedPosts />


      <Faq />
      <FloatingCharacter />

      <ContactForm />
    </div>
  );
}