"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

type Game = {
  id: number;
  title: string;
  thumbnail_url: string | null;
  category: string;
};

export function RelatedGames({
  games,
  currentGameId,
}: {
  games: Game[];
  currentGameId: number;
}) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const filtered = games.filter((g) => g.id !== currentGameId);

  if (filtered.length === 0) return null;

  return (
    <div className="related-section">
      {/* <h2 className="related-title">Más juegos</h2> */}
      <div className="related-grid">
        {filtered.map((game) => (
          <Link
            key={game.id}
            href={`/game/${game.id}`}
            className="related-card"
            onMouseEnter={() => setHoveredId(game.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <div className="related-card-cover">
              {game.thumbnail_url ? (
                <Image
                  src={game.thumbnail_url}
                  alt={game.title}
                  fill
                  sizes="160px"
                  className="related-card-image"
                  unoptimized
                  loading="lazy"
                />
              ) : (
                <div className="related-card-placeholder">Sin imagen</div>
              )}
              <div
                className={`related-card-overlay ${
                  hoveredId === game.id ? "visible" : ""
                }`}
              >
                <span className="related-card-name">{game.title}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
