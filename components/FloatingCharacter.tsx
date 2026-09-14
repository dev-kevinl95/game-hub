"use client";

import { useEffect, useRef, useState } from "react";

const IMAGES = Array.from({ length: 9 }, (_, i) => `/players/${i + 1}.png`);

function randomImage(exclude?: string): string {
  let pick: string;
  do {
    pick = IMAGES[Math.floor(Math.random() * IMAGES.length)];
  } while (pick === exclude && IMAGES.length > 1);
  return pick;
}

function SingleCharacter({ delay }: { delay: number }) {
  const [src, setSrc] = useState(IMAGES[0]);
  const [keyCount, setKeyCount] = useState(0);
  const [firstRun, setFirstRun] = useState(true);
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    setSrc(randomImage());
  }, []);

  function handleAnimationEnd() {
    setFirstRun(false);
    setKeyCount((k) => k + 1);
    setSrc(randomImage(src));
  }

  return (
    <div
      className="floating-character floating-character--rtl"
      key={`${keyCount}`}
      style={firstRun ? { animationDelay: `${delay}s` } : undefined}
      onAnimationEnd={handleAnimationEnd}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="floating-character-img"
      />
    </div>
  );
}

export function FloatingCharacter() {
  return (
    <div className="floating-stage">
      <SingleCharacter delay={0} />
      <SingleCharacter delay={4} />
      <SingleCharacter delay={8} />
    </div>
  );
}
