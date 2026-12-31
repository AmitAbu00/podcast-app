import { expect, test } from "@playwright/test";
import { readChoices, saved } from "./helpers";

test("a first visit starts on the topics", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/topics$/);
  await expect(page.getByRole("heading", { name: "What are you into?" })).toBeVisible();
});

test("topics: the button counts down to three, then continues", async ({ page }) => {
  await page.goto("/topics");
  const cta = page.locator(".fill-cta");
  await expect(cta).toBeDisabled();
  await expect(cta).toHaveText("Pick 3 topics");
  await expect(page.getByText("Nothing highlighted yet.")).toBeVisible();

  await page.getByRole("button", { name: "Finance" }).click();
  await expect(cta).toHaveText("Pick 2 more");
  await page.getByRole("button", { name: "Comedy" }).click();
  await expect(cta).toHaveText("Pick 1 more");
  await expect(page.getByText("Your mix: Finance, Comedy")).toBeVisible();

  // Tapping again takes a topic out.
  await page.getByRole("button", { name: "Comedy" }).click();
  await expect(page.getByRole("button", { name: "Comedy" })).toHaveAttribute("aria-pressed", "false");
  await expect(cta).toHaveText("Pick 2 more");

  await page.getByRole("button", { name: "Science" }).click();
  await page.getByRole("button", { name: "History" }).click();
  await expect(cta).toBeEnabled();
  await expect(cta).toHaveText("Continue");
  await cta.click();
  await expect(page).toHaveURL(/\/drive$/);
  expect(await readChoices(page)).toEqual({ topics: [1, 7, 8], minutes: null, lang: "both" });
});

test("drive: steps by 5 between 10 and 95, and the line follows", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: null });
  await page.goto("/drive");
  const digits = page.getByRole("img");
  await expect(digits).toHaveAccessibleName("35 minutes");
  await expect(page.getByText("We'll look for episodes of 18 to 38 minutes")).toBeVisible();

  const less = page.getByRole("button", { name: "5 minutes less" });
  const more = page.getByRole("button", { name: "5 minutes more" });
  await more.click();
  await expect(digits).toHaveAccessibleName("40 minutes");
  await expect(page.getByText("episodes of 20 to 43 minutes")).toBeVisible();

  for (let i = 0; i < 6; i++) await less.click();
  await expect(digits).toHaveAccessibleName("10 minutes");
  await expect(less).toBeDisabled();
  await expect(page.getByText("episodes of 5 to 13 minutes")).toBeVisible();

  for (let i = 0; i < 17; i++) await more.click();
  await expect(digits).toHaveAccessibleName("95 minutes");
  await expect(more).toBeDisabled();
});

test("drive: Find my episode saves the default 35 and opens the episode", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: null });
  await page.goto("/drive");
  await page.getByRole("button", { name: "Find my episode" }).click();
  await expect(page).toHaveURL(/\/episode$/);
  expect((await readChoices(page)).minutes).toBe(35);
});

test("drive: back goes to the topics with the picks kept", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: 50 });
  await page.goto("/drive");
  await page.getByRole("link", { name: "Back to topics" }).click();
  await expect(page).toHaveURL(/\/topics$/);
  await expect(page.getByRole("button", { name: "AI & tech" })).toHaveAttribute("aria-pressed", "true");
});

test("guards: the drive and the episode send you back when something is missing", async ({ page }) => {
  await saved(page, { topics: [1], minutes: 35 });
  await page.goto("/drive");
  await expect(page).toHaveURL(/\/topics$/);
  await page.goto("/episode");
  await expect(page).toHaveURL(/\/topics$/);
});

test("guards: three topics but no drive time goes to the drive", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: null });
  await page.goto("/episode");
  await expect(page).toHaveURL(/\/drive$/);
});

test("coming back opens straight on the episode", async ({ page }) => {
  await saved(page, { topics: [1, 2, 3], minutes: 35 });
  await page.goto("/");
  await expect(page).toHaveURL(/\/episode$/);
  await expect(page.getByText("YOUR EPISODE")).toBeVisible();
});

test("saved choices that were tampered with are cleaned, not trusted", async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, '{"topics":[1,1,99,"x",2],"minutes":37}'), "drive-podcast:choices:v1");
  await page.goto("/");
  await expect(page).toHaveURL(/\/topics$/);
  await expect(page.getByText("Your mix: Finance, AI & tech")).toBeVisible();
});

test("a broken storage value starts over", async ({ page }) => {
  await page.addInitScript((k) => localStorage.setItem(k, "{not json"), "drive-podcast:choices:v1");
  await page.goto("/");
  await expect(page).toHaveURL(/\/topics$/);
  await expect(page.getByText("Nothing highlighted yet.")).toBeVisible();
});

test("an unknown address shows the not found page", async ({ page }) => {
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "This page doesn't exist." })).toBeVisible();
  await page.getByRole("link", { name: "Start" }).click();
  await expect(page).toHaveURL(/\/topics$/);
});
