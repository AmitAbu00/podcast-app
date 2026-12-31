import type { Episode, Lang } from "./types";

export const EPISODES_URL = "/data/episodes.json";
const TIMEOUT_MS = 10_000;

const isWhole = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi;
const isText = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

// Check one row of the episodes table. A row that fails any check is not used.
export function checkEpisode(row: unknown, topicIds: ReadonlySet<number>): Episode | null {
  if (typeof row !== "object" || row === null) return null;
  const r = row as Record<string, unknown>;
  if (!isWhole(r.id, 1, Number.MAX_SAFE_INTEGER)) return null;
  if (!isWhole(r.topic_id, 1, 1000) || !topicIds.has(r.topic_id)) return null;
  if (!isText(r.title) || !isText(r.show)) return null;
  if (!isWhole(r.minutes, 1, 300)) return null;
  if (!isWhole(r.score, 0, 100)) return null;
  if (typeof r.url !== "string" || !r.url.startsWith("https://")) return null;
  if (r.lang !== "en" && r.lang !== "he") return null;
  // A missing or odd picture doesn't drop the episode: it gets the placeholder.
  const artwork = typeof r.artwork === "string" && r.artwork.startsWith("https://") ? r.artwork : "";
  const published = typeof r.published === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.published) ? r.published : "";
  return {
    id: r.id,
    topic_id: r.topic_id,
    title: r.title.trim(),
    show: r.show.trim(),
    minutes: r.minutes,
    published,
    score: r.score,
    url: r.url,
    lang: r.lang as Lang,
    artwork,
  };
}

// Check the whole file. Throws when nothing usable is in it, which shows "The episodes didn't load".
export function parseEpisodes(data: unknown, topicIds: ReadonlySet<number>): Episode[] {
  const rows = (data as { episodes?: unknown } | null)?.episodes;
  if (!Array.isArray(rows)) throw new Error("episodes.json has no episodes list");
  const good: Episode[] = [];
  for (const row of rows) {
    const ep = checkEpisode(row, topicIds);
    if (ep) good.push(ep);
  }
  if (rows.length > good.length) console.warn(`episodes.json: skipped ${rows.length - good.length} bad rows`);
  if (good.length === 0) throw new Error("episodes.json has no valid episode");
  return good;
}

export async function fetchEpisodes(topicIds: ReadonlySet<number>, fetchImpl: typeof fetch = fetch): Promise<Episode[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(EPISODES_URL, { signal: controller.signal, cache: "no-cache" });
    if (!res.ok) throw new Error(`episodes.json: HTTP ${res.status}`);
    return parseEpisodes(await res.json(), topicIds);
  } finally {
    clearTimeout(timer);
  }
}
