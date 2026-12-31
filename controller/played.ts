"use client";

// Change 4: the episodes this phone has opened in Apple Podcasts or Spotify, so "Another" doesn't serve them first
// next time. Kept on the phone (local storage) like the choices, newest last, at most 300.

const KEY = "drive-podcast:played:v1";
const MAX = 300;

export function parsePlayed(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? [...new Set(data.filter((id): id is number => Number.isInteger(id) && id > 0))].slice(-MAX) : [];
  } catch {
    return [];
  }
}

function load(): number[] {
  try {
    return parsePlayed(window.localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export const played = {
  // Read once when the episode screen opens, so the list doesn't reshuffle while the user is on it.
  ids: (): Set<number> => (typeof window === "undefined" ? new Set() : new Set(load())),
  mark(id: number) {
    const next = [...load().filter((x) => x !== id), id].slice(-MAX);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage blocked: nothing to remember this visit.
    }
  },
};
