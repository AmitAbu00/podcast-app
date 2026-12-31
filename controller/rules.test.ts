import { describe, expect, it } from "vitest";
import type { Episode } from "@/model/types";
import { fillOf, fitsDrive, longest, pickEpisodes, resultOf, shortest, suggestTopics } from "./rules";

let next = 1;
const ep = (minutes: number, score: number, topic_id = 1, extra: Partial<Episode> = {}): Episode => ({
  id: next++,
  topic_id,
  title: `Episode ${minutes}`,
  show: "Show",
  minutes,
  published: "2026-12-01",
  score,
  url: "https://podcasts.apple.com/il/podcast/id1?i=1",
  lang: "en",
  artwork: "",
  ...extra,
});

const FIN = 1, COMEDY = 3, HISTORY = 8, SCIENCE = 7, SPORTS = 9;
const topics = [
  { id: FIN, slug: "finance", name: "Finance" },
  { id: COMEDY, slug: "comedy", name: "Comedy" },
  { id: SCIENCE, slug: "science", name: "Science" },
  { id: HISTORY, slug: "history", name: "History" },
  { id: SPORTS, slug: "sports", name: "Sports" },
];

describe("the rule on the project map", () => {
  it("passes the map's check case: drive 35, finance + comedy + history", () => {
    const rows = [ep(33, 82, FIN), ep(36, 74, COMEDY), ep(28, 80, FIN), ep(24, 85, HISTORY), ep(19, 81, COMEDY), ep(52, 88, FIN)];
    const ranked = pickEpisodes(rows, [FIN, COMEDY, HISTORY], 35);
    expect(ranked.map((r) => r.minutes)).toEqual([33, 36, 28, 24, 19]);
    expect(ranked.map((r) => r.result)).toEqual([88, 87, 80, 77, 67.5]);
  });

  it("keeps half the drive up to 3 minutes over", () => {
    expect([17, 18, 38, 39].map((m) => fitsDrive(m, 35))).toEqual([false, true, true, false]);
    expect([shortest(35), longest(35)]).toEqual([18, 38]);
    expect([shortest(10), longest(10)]).toEqual([5, 13]);
  });

  it("caps the fill at 100 and averages it with the score", () => {
    expect(fillOf(36, 35)).toBe(100);
    expect(fillOf(33, 35)).toBe(94);
    expect(resultOf(ep(33, 82), 35)).toBe(88);
  });

  it("drops episodes outside the chosen topics", () => {
    const ranked = pickEpisodes([ep(30, 90, SPORTS), ep(30, 50, FIN)], [FIN], 35);
    expect(ranked.map((r) => r.topic_id)).toEqual([FIN]);
  });

  it("breaks ties by score, then the newer episode, then the lower id", () => {
    // Both give result 80: (60 + 100) / 2 and (70 + 90) / 2.
    const a = ep(35, 60), b = ep(32, 70);
    expect(pickEpisodes([a, b], [FIN], 35).map((r) => r.id)).toEqual([b.id, a.id]);
    const old = ep(30, 70, FIN, { published: "2026-01-01" }), fresh = ep(30, 70, FIN, { published: "2026-12-20" });
    expect(pickEpisodes([old, fresh], [FIN], 35).map((r) => r.id)).toEqual([fresh.id, old.id]);
    const first = ep(30, 70), second = ep(30, 70);
    expect(pickEpisodes([second, first], [FIN], 35).map((r) => r.id)).toEqual([first.id, second.id]);
  });

  it("returns nothing when no episode fits", () => {
    expect(pickEpisodes([ep(60, 90)], [FIN], 10)).toEqual([]);
  });
});

describe("nothing fits: suggestions", () => {
  const rows = [ep(8, 50, SCIENCE), ep(9, 50, SCIENCE), ep(7, 50, SCIENCE), ep(6, 50, SPORTS), ep(12, 50, COMEDY), ep(12, 50, COMEDY), ep(40, 50, HISTORY)];

  it("offers the other topics that have an episode, most first, at most three", () => {
    const s = suggestTopics(rows, topics, [FIN], 10);
    expect(s.map((x) => [x.topic.slug, x.count])).toEqual([["science", 3], ["comedy", 2], ["sports", 1]]);
  });

  it("never suggests a chosen topic or one with nothing to offer", () => {
    const s = suggestTopics(rows, topics, [SCIENCE, COMEDY], 10);
    expect(s.map((x) => x.topic.slug)).toEqual(["sports"]);
    expect(suggestTopics(rows, topics, [FIN], 95)).toEqual([]);
  });
});
