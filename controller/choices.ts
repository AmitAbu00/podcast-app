"use client";

import { useSyncExternalStore } from "react";
import { TOPICS } from "@/model/topics";
import { DEFAULT_DRIVE, DRIVE_STEP, type LangChoice, MAX_DRIVE, MIN_DRIVE } from "./rules";

// What the user chose, kept on this phone (local storage). No account, nothing sent anywhere.
// lang (change 3): "both" until the user picks a language. Choices saved before it existed read as "both".
export type Choices = { topics: number[]; minutes: number | null; lang: LangChoice };

const KEY = "drive-podcast:choices:v1";
const known = new Set(TOPICS.map((t) => t.id));
const EMPTY: Choices = { topics: [], minutes: null, lang: "both" };
const LANGS: readonly LangChoice[] = ["both", "en", "he"];

// Read what was saved, and drop anything that no longer makes sense (an old topic, an odd minute count).
export function parseChoices(raw: string | null): Choices {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as { topics?: unknown; minutes?: unknown; lang?: unknown };
    const topics = Array.isArray(data.topics)
      ? [...new Set(data.topics.filter((t): t is number => typeof t === "number" && known.has(t)))]
      : [];
    const m = data.minutes;
    const minutes =
      typeof m === "number" && Number.isInteger(m) && m >= MIN_DRIVE && m <= MAX_DRIVE && m % DRIVE_STEP === 0 ? m : null;
    const lang = LANGS.includes(data.lang as LangChoice) ? (data.lang as LangChoice) : "both";
    return { topics, minutes, lang };
  } catch {
    return EMPTY;
  }
}

let current: Choices | null = null;
const listeners = new Set<() => void>();

function read(): Choices {
  if (current) return current;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // Storage blocked (private mode): choices live in memory for this visit.
  }
  current = parseChoices(raw);
  return current;
}

function write(next: Choices) {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Same as above: keep going in memory.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

// null while the page is built on the server, the saved choices once it runs on the phone.
export function useChoices(): Choices | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

export const choices = {
  get: read,
  toggleTopic(id: number) {
    const { topics } = read();
    write({ ...read(), topics: topics.includes(id) ? topics.filter((t) => t !== id) : [...topics, id] });
  },
  addTopics(ids: number[]) {
    write({ ...read(), topics: [...new Set([...read().topics, ...ids])] });
  },
  setMinutes(minutes: number) {
    write({ ...read(), minutes });
  },
  setLang(lang: LangChoice) {
    write({ ...read(), lang });
  },
  drive: () => read().minutes ?? DEFAULT_DRIVE,
};
