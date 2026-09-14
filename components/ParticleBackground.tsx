"use client";

import { useEffect, useState } from "react";

const PARTICLES = 24;

function randomBetween(min: number, max: number, seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) % 233280;
  const normalized = (x - Math.floor(x));
  return min + normalized * (max - min);
}

type Particle = {
  id: number;
  size: number;
  x: number;
  delay: number;
  duration: number;
  opacity: number;
};

function generateParticles(): Particle[] {
  return Array.from({ length: PARTICLES }, (_, i) => ({
    id: i,
    size: randomBetween(2, 5, i),
    x: randomBetween(0, 100, i + 100),
    delay: randomBetween(0, 20, i + 200),
    duration: randomBetween(15, 30, i + 300),
    opacity: randomBetween(0.15, 0.4, i + 400),
  }));
}

export function ParticleBackground() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    setParticles(generateParticles());
  }, []);

  if (particles.length === 0) return null;

  return (
    <div className="particles" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            "--size": `${p.size}px`,
            "--x": `${p.x}%`,
            "--delay": `${p.delay}s`,
            "--duration": `${p.duration}s`,
            "--opacity": p.opacity,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
