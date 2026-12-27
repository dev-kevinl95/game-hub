"use client";

import { useRef } from "react";

const shorts = [
  { id: "BnZrWEU634Q", title: "Short de YouTube 1" },
  { id: "BIcIiZZZkr4", title: "Short de YouTube 2" },
  { id: "YO8VdcGkpz0", title: "Short de YouTube 3" },
];

export function ShortVideos() {
  const trackRef = useRef<HTMLDivElement>(null);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;

    const card = track.querySelector<HTMLElement>(".short-video-card");
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * ((card?.offsetWidth ?? track.clientWidth) + gap),
      behavior: "smooth",
    });
  }

  return (
    <section id="shorts" className="shorts-section" aria-labelledby="shorts-title">
      <div className="shorts-heading-row">
        <h2 className="shorts-title" id="shorts-title">
          Videos cortos
        </h2>
        <div className="shorts-controls" aria-label="Controles de videos">
          <button
            className="shorts-arrow"
            type="button"
            aria-label="Ver videos anteriores"
            onClick={() => scroll(-1)}
          >
            ‹
          </button>
          <button
            className="shorts-arrow"
            type="button"
            aria-label="Ver videos siguientes"
            onClick={() => scroll(1)}
          >
            ›
          </button>
        </div>
      </div>
      <div className="shorts-track" ref={trackRef}>
        {shorts.map((short) => (
          <article className="short-video-card" key={short.id}>
            <iframe
              className="short-video-frame"
              src={`https://www.youtube-nocookie.com/embed/${short.id}`}
              title={short.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </article>
        ))}
      </div>
      <p className="shorts-hint">Desliza para descubrir los demás videos</p>
    </section>
  );
}
