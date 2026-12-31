import type { Episode, Lang, Topic } from "@/model/types";

// The decisions on the project map (Dec 26).
export const MIN_TOPICS = 3; // at least three topics to start
export const MIN_DRIVE = 10;
export const MAX_DRIVE = 95;
export const DRIVE_STEP = 5;
export const DEFAULT_DRIVE = 35;
export const OVER_MINUTES = 3; // an episode may run up to 3 minutes past the drive
export const OVER_PENALTY = 10; // change 2: each minute past the drive costs 10 points of fill

// From half the drive to 3 minutes over it.
export const shortest = (drive: number) => Math.ceil(drive / 2);
export const longest = (drive: number) => drive + OVER_MINUTES;
export const fitsDrive = (minutes: number, drive: number) => minutes >= drive / 2 && minutes <= longest(drive);

// How much of the drive the episode fills, 0 to 100.
// Change 2: in version 1 an episode that ran past the drive got a full 100, the same as one that ends right
// as you park. Now each minute past the drive takes 10 points off, so an episode that ends in time wins.
export const fillOf = (minutes: number, drive: number) =>
  minutes <= drive ? Math.round((minutes / drive) * 100) : Math.max(0, 100 - (minutes - drive) * OVER_PENALTY);

// Change 3: the language the user wants to hear.
export type LangChoice = Lang | "both";
export const speaks = (ep: Episode, lang: LangChoice) => lang === "both" || ep.lang === lang;

// Score and fill count the same.
export const resultOf = (ep: Episode, drive: number) => (ep.score + fillOf(ep.minutes, drive)) / 2;

export type Ranked = Episode & { fill: number; result: number };

// Keep the episodes in the chosen topics that fit the drive, best first.
// Ties: higher score, then the newer episode, then the lower id.
export function pickEpisodes(
  episodes: readonly Episode[],
  topicIds: readonly number[],
  drive: number,
  lang: LangChoice = "both",
): Ranked[] {
  const chosen = new Set(topicIds);
  return episodes
    .filter((ep) => chosen.has(ep.topic_id) && speaks(ep, lang) && fitsDrive(ep.minutes, drive))
    .map((ep) => ({ ...ep, fill: fillOf(ep.minutes, drive), result: resultOf(ep, drive) }))
    .sort(
      (a, b) =>
        b.result - a.result || b.score - a.score || b.published.localeCompare(a.published) || a.id - b.id,
    );
}

export type Suggestion = { topic: Topic; count: number };

// Nothing fits: the other topics that do have an episode of this length, most episodes first, at most three.
export function suggestTopics(
  episodes: readonly Episode[],
  topics: readonly Topic[],
  topicIds: readonly number[],
  drive: number,
  lang: LangChoice = "both",
  max = 3,
): Suggestion[] {
  const chosen = new Set(topicIds);
  return topics
    .filter((t) => !chosen.has(t.id))
    .map((topic) => ({ topic, count: episodes.filter((ep) => ep.topic_id === topic.id && speaks(ep, lang) && fitsDrive(ep.minutes, drive)).length }))
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count || a.topic.id - b.topic.id)
    .slice(0, max);
}

// Change 4: episodes already played move to the end of the list, in the same order among themselves.
export function playedLast<T extends { id: number }>(ranked: readonly T[], played: ReadonlySet<number>): T[] {
  return [...ranked.filter((ep) => !played.has(ep.id)), ...ranked.filter((ep) => played.has(ep.id))];
}

export const clampDrive = (m: number) => Math.max(MIN_DRIVE, Math.min(MAX_DRIVE, m));
