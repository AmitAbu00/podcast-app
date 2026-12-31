import { describe, expect, it } from "vitest";
import { checkEpisode, parseEpisodes } from "./episodes";
import { TOPICS } from "./topics";
import realFile from "@/public/data/episodes.json";

const ids = new Set(TOPICS.map((t) => t.id));
const good = {
  id: 1, topic_id: 1, title: "Title", show: "Show", minutes: 30, published: "2026-12-01",
  score: 70, url: "https://podcasts.apple.com/il/podcast/id1?i=2", lang: "he",
  artwork: "https://is1-ssl.mzstatic.com/image/x.jpg",
};

describe("checking the episodes file", () => {
  it("accepts a good row", () => {
    expect(checkEpisode(good, ids)).toEqual(good);
  });

  it.each([
    ["no id", { id: undefined }],
    ["unknown topic", { topic_id: 42 }],
    ["empty title", { title: "  " }],
    ["no length", { minutes: null }],
    ["minutes not whole", { minutes: 30.5 }],
    ["score over 100", { score: 101 }],
    ["not an https link", { url: "javascript:alert(1)" }],
    ["unknown language", { lang: "fr" }],
  ])("rejects a row with %s", (_, change) => {
    expect(checkEpisode({ ...good, ...change }, ids)).toBeNull();
  });

  it("keeps a row without a usable picture, with no picture", () => {
    expect(checkEpisode({ ...good, artwork: undefined }, ids)).toEqual({ ...good, artwork: "" });
    expect(checkEpisode({ ...good, artwork: "http://x/y.jpg" }, ids)).toEqual({ ...good, artwork: "" });
  });

  it("skips bad rows and keeps the rest", () => {
    expect(parseEpisodes({ episodes: [good, { ...good, id: 2, score: -1 }] }, ids)).toHaveLength(1);
  });

  it("fails when the file has no usable episode", () => {
    expect(() => parseEpisodes({}, ids)).toThrow();
    expect(() => parseEpisodes({ episodes: [] }, ids)).toThrow();
    expect(() => parseEpisodes(null, ids)).toThrow();
  });

  it("accepts every row of the notebook's real file", () => {
    const rows = (realFile as { episodes: unknown[] }).episodes;
    expect(parseEpisodes(realFile, ids)).toHaveLength(rows.length);
  });
});
