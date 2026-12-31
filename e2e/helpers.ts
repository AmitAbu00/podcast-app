import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";

export const KEY = "drive-podcast:choices:v1";
export type Choices = { topics: number[]; minutes: number | null; lang?: "both" | "en" | "he" };
export const real = JSON.parse(readFileSync("public/data/episodes.json", "utf8")) as {
  as_of: string;
  episodes: { id: number; topic_id: number; title: string; show: string; minutes: number; lang: string; url: string }[];
};

// Start a visit with choices already saved on the phone. Only on the first load, so reloads keep what the app saved.
export async function saved(page: Page, choices: Choices) {
  await page.addInitScript(
    ([k, v]) => {
      if (!sessionStorage.getItem("seeded")) {
        localStorage.setItem(k, v);
        sessionStorage.setItem("seeded", "1");
      }
    },
    [KEY, JSON.stringify(choices)] as const,
  );
}

export async function serveEpisodes(page: Page, episodes: unknown) {
  await page.route("**/data/episodes.json", (r) => r.fulfill({ json: { as_of: real.as_of, episodes } }));
}

export const readChoices = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), KEY);
