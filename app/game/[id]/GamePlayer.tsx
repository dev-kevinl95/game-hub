"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const FALLBACK = { w: 960, h: 600 };
const RATIO = 16 / 9;
const POLL_MS = 250;
const NON_UNITY_GRACE_MS = 2500;
const MAX_LOAD_MS = 45000;

type UnityGameInstance = {
  Module?: {
    totalDependenciesDataURL?: number;
    totalDependencies?: number;
  };
};

export function GamePlayer({
  gameId,
  playUrl,
  thumbnail,
  title,
}: {
  gameId: number;
  playUrl: string;
  thumbnail: string | null;
  title: string;
}) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [native, setNative] = useState(FALLBACK);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const counted = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadPollRef = useRef<number | null>(null);
  const iframeLoadedAtRef = useRef(0);

  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    if (localStorage.getItem("gamePortalToken")) return;
    fetch(`/api/games/${gameId}`, { method: "POST" }).catch(() => {});
  }, [gameId]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  const measureNative = useCallback(() => {
    let doc: Document | null;
    try {
      doc = iframeRef.current?.contentDocument ?? null;
    } catch {
      doc = null;
    }
    if (!doc?.documentElement) return;
    const de = doc.documentElement;
    const nw = de.scrollWidth || de.clientWidth;
    const nh = de.scrollHeight || de.clientHeight;
    if (nw >= 50 && nh >= 50) setNative({ w: nw, h: nh });
  }, []);

  const applyScale = useCallback(() => {
    const box = containerRef.current;
    if (!box) return;
    const boxW = box.clientWidth || box.offsetWidth;
    if (!boxW) return;
    const boxH = boxW / RATIO;
    const s = Math.min(boxW / native.w, boxH / native.h);
    setScale(s);
    setOffset({
      x: Math.round((boxW - native.w * s) / 2),
      y: Math.round((boxH - native.h * s) / 2),
    });
  }, [native.w, native.h]);

  const finishLoading = useCallback(() => {
    if (loadPollRef.current != null) {
      self.clearInterval(loadPollRef.current);
      loadPollRef.current = null;
    }
    setProgress(null);
    setLoading(false);
  }, []);

  const startReadyDetection = useCallback(() => {
    iframeLoadedAtRef.current = Date.now();
    if (loadPollRef.current != null) {
      self.clearInterval(loadPollRef.current);
    }
    loadPollRef.current = self.setInterval(() => {
      const elapsed = Date.now() - iframeLoadedAtRef.current;
      const win = iframeRef.current?.contentWindow as
        | (Window & { gameInstance?: UnityGameInstance })
        | null;
      const gi = win?.gameInstance;

      if (gi) {
        const unityModule = gi.Module;
        const remaining = unityModule?.totalDependenciesDataURL;
        if (remaining != null) {
          const total = unityModule?.totalDependencies ?? 0;
          setProgress(
            total > 0
              ? Math.max(0, Math.min(99, Math.round(100 * (1 - remaining / total))))
              : 99
          );
          if (remaining === 0) {
            finishLoading();
            return;
          }
        } else if (elapsed > NON_UNITY_GRACE_MS) {
          finishLoading();
          return;
        }
      } else if (elapsed > NON_UNITY_GRACE_MS) {
        finishLoading();
        return;
      }

      if (elapsed > MAX_LOAD_MS) {
        finishLoading();
      }
    }, POLL_MS);
  }, [finishLoading]);

  useEffect(() => {
    return () => {
      if (loadPollRef.current != null) {
        self.clearInterval(loadPollRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    let last: { w: number; h: number } | null = null;
    let stable = 0;
    const started = Date.now();
    const timer = self.setInterval(() => {
      const el = iframeRef.current?.contentDocument?.documentElement;
      if (!el) return;
      const nw = el.scrollWidth || el.clientWidth;
      const nh = el.scrollHeight || el.clientHeight;
      if (last && last.w === nw && last.h === nh) {
        stable += 1;
        if (stable >= 2 || Date.now() - started > 5000) {
          self.clearInterval(timer);
          return;
        }
      } else {
        stable = 0;
        last = { w: nw, h: nh };
        if (nw >= 50 && nh >= 50) setNative({ w: nw, h: nh });
      }
      if (Date.now() - started > 5000) {
        self.clearInterval(timer);
      }
    }, 300);
    return () => self.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (loading) return;
    applyScale();
    const box = containerRef.current;
    if (!box) return;
    let raf = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(applyScale);
    });
    observer.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [loading, native.w, native.h, applyScale]);

  useEffect(() => {
    if (loading) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") measureNative();
    };
    self.addEventListener("focus", measureNative);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      self.removeEventListener("focus", measureNative);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loading, measureNative]);

  return (
    <div ref={containerRef} className="player">
      <div className="player-mobile">
        <div className="player-mobile-box">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              width={160}
              height={120}
              className="player-mobile-icon"
              unoptimized
            />
          ) : (
            <span className="player-mobile-emoji">🎮</span>
          )}
          <p className="player-mobile-title">{title}</p>
          <p className="player-mobile-note">
            Para jugarlo, ábrelo desde un escritorio.
          </p>
        </div>
      </div>
      {loading && (
        <div className="player-loading">
          <span className="spinner" aria-hidden="true" />
          <p className="player-loading-text">Cargando juego...</p>
          <p className="player-loading-title">{title}</p>
          {progress != null && (
            <span className="player-loading-progress">{progress}%</span>
          )}
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={playUrl}
        className="player-iframe"
        allow="fullscreen; autoplay"
        onLoad={() => {
          measureNative();
          startReadyDetection();
        }}
        style={
          isFullscreen
            ? {
                width: native.w + "px",
                height: native.h + "px",
                transform: "translate(-50%, -50%)",
                top: "50%",
                left: "50%",
              }
            : {
                width: native.w + "px",
                height: native.h + "px",
                transform: `scale(${scale})`,
                top: offset.y + "px",
                left: offset.x + "px",
              }
        }
      />
      <button
        type="button"
        onClick={toggleFullscreen}
        className="player-fullscreen-btn"
        aria-label={isFullscreen ? "Salir de pantalla completa" : "Ver en pantalla completa"}
        title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
      >
        {isFullscreen ? (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 9 4 4M4 9V4h5M15 9l5-5M20 9V4h-5M9 15l-5 5M4 15v5h5M15 15l5 5M20 15v-5h-5" />
          </svg>
        ) : (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
          </svg>
        )}
      </button>
    </div>
  );
}