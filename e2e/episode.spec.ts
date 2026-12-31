import { expect, test } from "@playwright/test";
import { readChoices, real, saved, serveEpisodes } from "./helpers";

const ep = (id: number, topic_id: number, minutes: number, title = `Episode ${id}`, lang = "en") => ({
  id, topic_id, title, show: `Show ${id}`, minutes, published: "2026-12-01", score: 50,
  url: `https://podcasts.apple.com/il/podcast/id1?i=${id}`, lang, artwork: "",
});

test("the full path, from topics to the play sheet", async ({ page }) => {
  await page.goto("/topics");
  for (const name of ["Finance", "AI & tech", "Science"]) await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Continue to your drive" }).click();
  await page.getByRole("button", { name: "Find my episode" }).click();

  await expect(page.getByText("YOUR EPISODE")).toBeVisible();
  await expect(page.getByText(/^1 OF \d+$/)).toBeVisible();
  const minutes = Number(await page.locator(".minutes-card .n").textContent());
  expect(minutes).toBeGreaterThanOrEqual(18);
  expect(minutes).toBeLessThanOrEqual(38);

  await page.getByRole("button", { name: "Play" }).click();
  const sheet = page.getByRole("dialog", { name: "Play it in" });
  await expect(sheet).toBeVisible();
  const apple = sheet.getByRole("link", { name: /Apple Podcasts/ });
  await expect(apple).toHaveAttribute("href", /^https:\/\/podcasts\.apple\.com\/il\/podcast\/id\d+\?i=\d+$/);
  await expect(apple).toHaveAttribute("target", "_blank");
  await expect(sheet.getByRole("link", { name: /Spotify/ })).toHaveAttribute("href", /^https:\/\/open\.spotify\.com\/search\//);

  await sheet.getByRole("button", { name: "Not now" }).click();
  await expect(sheet).toBeHidden();
});

test("persistence: a reload keeps the topics, the drive and lands on the episode", async ({ page }) => {
  await saved(page, { topics: [3, 5, 9], minutes: 50 });
  await page.goto("/episode");
  await expect(page.getByRole("link", { name: /Your drive, 50 minutes/ })).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/episode$/);
  await expect(page.getByRole("link", { name: /Your drive, 50 minutes/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /3 topics/ })).toBeVisible();
});

test("the pills lead back to change the drive or the topics", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await page.getByRole("link", { name: /Your drive, 35 minutes/ }).click();
  await expect(page).toHaveURL(/\/drive$/);
  await page.getByRole("button", { name: "5 minutes more" }).click();
  await page.getByRole("button", { name: "Find my episode" }).click();
  await expect(page.getByRole("link", { name: /Your drive, 40 minutes/ })).toBeVisible();
  await page.getByRole("link", { name: /3 topics/ }).click();
  await expect(page).toHaveURL(/\/topics$/);
});

test("ranking: the best result first, Another walks the list and wraps", async ({ page }) => {
  // The map's check case: drive 35, Finance + Comedy + History; the 52-minute one is too long.
  const rows: [number, number, number][] = [[33, 82, 1], [36, 74, 3], [28, 80, 1], [24, 85, 8], [19, 81, 3], [52, 88, 1], [30, 99, 2]];
  await serveEpisodes(page, rows.map(([m, score, topic], i) => ({ ...ep(i + 1, topic, m), score })));
  await saved(page, { topics: [1, 3, 8], minutes: 35 });
  await page.goto("/episode");
  const n = page.locator(".minutes-card .n");
  const order: string[] = [];
  for (let i = 0; i < 5; i++) {
    await expect(page.getByText(`${i + 1} OF 5`)).toBeVisible();
    order.push((await n.textContent()) ?? "");
    await page.getByRole("button", { name: "Another" }).click();
  }
  expect(order).toEqual(["33", "36", "28", "24", "19"]);
  await expect(page.getByText("1 OF 5")).toBeVisible();
});

test("the fit line says how the episode ends against the drive", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 35), ep(2, 1, 37), ep(3, 1, 34)].map((e, i) => ({ ...e, score: [90, 80, 10][i] })));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByText("Ends right as you park")).toBeVisible();
  await page.getByRole("button", { name: "Another" }).click();
  await expect(page.getByText("Runs 2 minutes past your drive")).toBeVisible();
  await page.getByRole("button", { name: "Another" }).click();
  await expect(page.getByText("Ends 1 minute before you park")).toBeVisible();
});

test("one fitting episode: Another is off", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 30)]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByText("1 OF 1")).toBeVisible();
  await expect(page.getByRole("button", { name: "Another" })).toBeDisabled();
});

test("a Hebrew episode reads right to left", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 30, "למה הכול מתייקר", "he")]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "למה הכול מתייקר" })).toHaveAttribute("dir", "rtl");
  await expect(page.getByText("HEBREW", { exact: true })).toBeVisible();
});

test("the sheet closes on the scrim and on Escape", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  const sheet = page.getByRole("dialog", { name: "Play it in" });
  await page.getByRole("button", { name: "Play" }).click();
  await expect(sheet).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await page.getByRole("button", { name: "Play" }).click();
  await expect(sheet).toBeVisible();
  await page.mouse.click(195, 100);
  await expect(sheet).toBeHidden();
});

test("nothing fits: suggests topics that do, and adding one shows an episode", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 60), ep(2, 7, 9), ep(3, 7, 12), ep(4, 5, 10), ep(5, 4, 11, "Crime pick")]);
  await saved(page, { topics: [1, 2, 3], minutes: 10 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "Nothing fits 10 minutes." })).toBeVisible();
  await expect(page.getByText("Your 3 topics have no episode of 5 to 13 minutes.")).toBeVisible();

  const offers = page.getByRole("group", { name: "Topics that have an episode" }).getByRole("button");
  await expect(offers).toHaveCount(3);
  await expect(offers.first()).toContainText("Science");
  await expect(offers.first()).toContainText("2 episodes");
  await expect(offers.first()).toHaveAttribute("aria-pressed", "true");

  // Nothing highlighted: the main button turns into a hint.
  await offers.first().click();
  await expect(page.getByText("Pick a topic")).toBeVisible();

  await page.getByRole("button", { name: /True crime/ }).click();
  await page.getByRole("button", { name: "Show my episode" }).click();
  await expect(page.getByRole("heading", { name: "Crime pick" })).toBeVisible();
  await expect(page.getByRole("link", { name: /4 topics/ })).toBeVisible();
});

test("nothing fits anywhere: only Change time is offered", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 60), ep(2, 2, 70)]);
  await saved(page, { topics: [1, 2, 3], minutes: 10 });
  await page.goto("/episode");
  await expect(page.getByText("No topic has an episode of 5 to 13 minutes.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Show my episode" })).toHaveCount(0);
  await page.getByRole("link", { name: "Change time" }).click();
  await expect(page).toHaveURL(/\/drive$/);
});

test("finding: shown while the episodes are on their way", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/data/episodes.json", async (r) => {
    await gate;
    await r.fulfill({ json: real });
  });
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("status")).toHaveText("Finding your 35 minutes");
  release();
  await expect(page.getByText(/^1 OF \d+$/)).toBeVisible();
});

test("didn't load: a network failure, then Try again works", async ({ page }) => {
  let fail = true;
  await page.route("**/data/episodes.json", (r) => (fail ? r.abort() : r.fulfill({ json: real })));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "The episodes didn't load." })).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText(/^1 OF \d+$/)).toBeVisible();
});

test("didn't load: a broken file", async ({ page }) => {
  await page.route("**/data/episodes.json", (r) => r.fulfill({ body: "{oops", contentType: "application/json" }));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "The episodes didn't load." })).toBeVisible();
});

test("didn't load: a server error", async ({ page }) => {
  await page.route("**/data/episodes.json", (r) => r.fulfill({ status: 500, body: "" }));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "The episodes didn't load." })).toBeVisible();
});

test("didn't load: a file with no usable row", async ({ page }) => {
  await serveEpisodes(page, [{ id: 1, title: "no topic" }]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "The episodes didn't load." })).toBeVisible();
});

test("bad rows are skipped, good ones still show", async ({ page }) => {
  await serveEpisodes(page, [{ id: 9, topic_id: 1, title: "", minutes: 30 }, ep(1, 1, 30, "Good one")]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "Good one" })).toBeVisible();
  await expect(page.getByText("1 OF 1")).toBeVisible();
});

// Version 2 changes

test("change 1: the episode's cover picture, or the show's initials when there is none", async ({ page }) => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10" fill="red"/></svg>';
  await serveEpisodes(page, [{ ...ep(1, 1, 33), artwork: "https://example.com/cover.jpg", score: 90 }, { ...ep(2, 1, 30), show: "Planet Money" }]);
  await page.route("https://example.com/cover.jpg", (r) => r.fulfill({ contentType: "image/svg+xml", body: svg }));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("img", { name: "Cover of Show 1" })).toHaveAttribute("src", "https://example.com/cover.jpg");
  await page.getByRole("button", { name: "Another" }).click();
  await expect(page.getByRole("img", { name: "Cover of Planet Money" })).toHaveText("PM");
});

test("change 1: a picture that fails to load turns into the placeholder", async ({ page }) => {
  await serveEpisodes(page, [{ ...ep(1, 1, 33), show: "Short Wave", artwork: "https://example.com/broken.jpg" }]);
  await page.route("https://example.com/broken.jpg", (r) => r.fulfill({ status: 404, body: "" }));
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("img", { name: "Cover of Short Wave" })).toHaveText("SW");
});

test("change 2: an episode that ends in time beats one that runs past the drive", async ({ page }) => {
  // Same score. In version 1 both had a full fill and the longer one came first by id order of the file.
  await serveEpisodes(page, [{ ...ep(1, 1, 38, "Runs over"), score: 80 }, { ...ep(2, 1, 34, "Ends in time"), score: 80 }]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "Ends in time" })).toBeVisible();
});

test("change 3: the language choice is saved and filters the episodes", async ({ page }) => {
  await serveEpisodes(page, [{ ...ep(1, 1, 30, "English one"), score: 90 }, ep(2, 1, 30, "פרק בעברית", "he")]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/drive");
  const lang = page.getByRole("group", { name: "Language" });
  await expect(lang.getByRole("button", { name: "Both" })).toHaveAttribute("aria-pressed", "true");
  await lang.getByRole("button", { name: "Hebrew" }).click();
  await expect(lang.getByRole("button", { name: "Hebrew" })).toHaveAttribute("aria-pressed", "true");
  expect((await readChoices(page)).lang).toBe("he");
  await page.getByRole("button", { name: "Find my episode" }).click();
  await expect(page.getByRole("heading", { name: "פרק בעברית" })).toBeVisible();
  await expect(page.getByText("1 OF 1")).toBeVisible();
});

test("change 3: nothing in the chosen language says so", async ({ page }) => {
  await serveEpisodes(page, [ep(1, 1, 30), ep(2, 7, 30, "מדע", "he")]);
  await saved(page, { topics: [1, 2, 3], minutes: 35, lang: "he" });
  await page.goto("/episode");
  await expect(page.getByText("Your 3 topics have no Hebrew episode of 18 to 38 minutes.")).toBeVisible();
  await expect(page.getByRole("group", { name: "Topics that have an episode" }).getByRole("button")).toHaveCount(1);
});

test("change 4: an episode opened in Apple Podcasts moves to the end next time", async ({ page, context }) => {
  await context.route("https://podcasts.apple.com/**", (r) => r.fulfill({ body: "<title>Apple</title>", contentType: "text/html" }));
  await serveEpisodes(page, [{ ...ep(1, 1, 33, "Best"), score: 90 }, { ...ep(2, 1, 30, "Second"), score: 80 }]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByRole("heading", { name: "Best" })).toBeVisible();
  await page.getByRole("button", { name: "Play" }).click();
  await page.getByRole("dialog", { name: "Play it in" }).getByRole("link", { name: /Apple Podcasts/ }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("drive-podcast:played:v1"))).toBe("[1]");
  await page.bringToFront();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Second" })).toBeVisible();
  await page.getByRole("button", { name: "Another" }).click();
  await expect(page.getByRole("heading", { name: "Best" })).toBeVisible();
  await expect(page.getByText("PLAYED", { exact: true })).toBeVisible();
});

test("change 5: the card says when the episode ends if you start now", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-05T08:00:00"));
  await serveEpisodes(page, [ep(1, 1, 33)]);
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/episode");
  await expect(page.getByText(/^Start now and it ends at 0?8:33/)).toBeVisible();
});
