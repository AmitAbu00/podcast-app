import type { Topic } from "./types";
import topicsFile from "@/public/data/topics.json";

// The topics table, read when the site is built, so the first screen never waits for it.
export const TOPICS: readonly Topic[] = topicsFile;

export const topicById = new Map(TOPICS.map((t) => [t.id, t]));
