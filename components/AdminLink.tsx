"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const TOKEN_KEY = "gamePortalToken";
const TOKEN_EVENT = "gamePortalTokenChange";

function subscribeToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(TOKEN_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(TOKEN_EVENT, callback);
  };
}

function getTokenSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(TOKEN_KEY) !== null;
}

export function AdminLink() {
  const hasToken = useSyncExternalStore(subscribeToken, getTokenSnapshot, () => false);

  if (!hasToken) return null;

  return (
    <Link href="/admin" className="nav-link">
      Admin
    </Link>
  );
}