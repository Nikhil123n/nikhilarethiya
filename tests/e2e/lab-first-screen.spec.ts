import { expect, test } from "@playwright/test";

// Review page /lab/first-screen: the home page plus proposals still under review.

test("phone toolkit keeps every tool and count in at most about 2.3 screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const toolkit = page.locator("#toolkit");
  await expect(toolkit.locator(".toolkit-tool")).toHaveCount(19);
  await expect(toolkit.locator(".toolkit-tool-cue")).not.toHaveCount(0);
  const height = await toolkit.evaluate((section) => section.getBoundingClientRect().height);
  expect(height / 664).toBeLessThanOrEqual(2.3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("National Informatics Centre uses the shared Experience card with the yellow checklist note", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const nic = page.locator('.experience-story-card[data-experience-id="nic"]');
  const sndl = page.locator('.experience-story-card[data-experience-id="sndl"]');
  await expect(nic).not.toHaveClass(/experience-story-card--nic/);
  await expect(nic.locator("h3")).toHaveText("Software Developer");
  await expect(nic.locator(".experience-story-metric strong")).toHaveText("708");
  await expect(nic.locator(".experience-takeaway")).toBeVisible();
  // Same type as the other chapters.
  const type = (card: typeof nic) => card.evaluate((article) =>
    [".experience-stop-eyebrow", "h3", ".experience-company", ".experience-impact", ".experience-tag"].map((selector) => {
      const style = getComputedStyle(article.querySelector(selector)!);
      return `${style.fontFamily} ${style.fontSize} ${style.fontWeight}`;
    }),
  );
  expect(await type(nic)).toEqual(await type(sndl));
  // The hero's note, reused.
  const note = nic.locator(".experience-key-impact .certifications-card.plan-note");
  await expect(note.locator(".plan-note__item")).toHaveCount(5);
  await expect(note.locator(".certification-check")).toHaveCount(5);
  expect(await note.evaluate((sheet) => getComputedStyle(sheet).getPropertyValue("--sheet").trim())).toBe("#f3dfa0");
});

test("the road names each company and the progress strip what each chapter taught", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  await expect(page.locator(".experience-route-station-note > span")).toHaveText([
    "National Informatics Centre", "System Neural Development Lab", "United Nations", "HIVE Labs",
  ]);
  await expect(page.locator(".experience-progress-item")).toHaveText([
    /Migrate legacy systems carefully/, /Start with observable foundations/, /Treat data quality as product quality/, /Give research tools real ergonomics/,
  ]);
  await expect(page.locator(".experience-stop-eyebrow").first()).toHaveText("Chapter 01");
  // Each note stays two lines (company, then dates) at the larger lab type.
  const heights = await page.locator(".experience-route-station-note").evaluateAll((notes) => notes.map((note) => note.getBoundingClientRect().height));
  for (const height of heights) expect(height).toBeLessThan(50);
  // Home keeps the theme labels until this is approved.
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  await expect(page.locator(".experience-route-station-note > span").first()).toHaveText("Civic systems");
});

test("road stops are labelled links with readable company and dates", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const stops = page.getByRole("link", { name: /^Chapter 0\d: / });
  await expect(stops).toHaveCount(4);
  await expect(stops.first()).toHaveAttribute("href", "#chapter-nic");
  const sizes = await page.locator(".experience-route-station-note").first().evaluate((note) => ({
    company: parseFloat(getComputedStyle(note.querySelector("span")!).fontSize),
    date: parseFloat(getComputedStyle(note).fontSize),
  }));
  expect(sizes.company).toBeGreaterThanOrEqual(17);
  expect(sizes.date).toBeGreaterThanOrEqual(14);
  // Static layout: a stop scrolls its card just under the top bar.
  await page.getByRole("link", { name: /^Chapter 04: HIVE Labs/ }).click();
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("chapter-hive")!.getBoundingClientRect().top))).toBe(88);
});

test("in the pinned story a road stop opens its chapter", async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 860 });
  await page.goto("/lab/first-screen?motion=full", { waitUntil: "networkidle" });
  await page.locator('.tab-nav a[href="#experience"]').click();
  const section = page.locator("#experience");
  await expect(section).toHaveAttribute("data-layout", "pinned");
  await expect(section).toHaveAttribute("data-active-chapter", "nic", { timeout: 5_000 });
  for (const id of ["un", "sndl", "hive", "nic"]) {
    await page.locator(`a.experience-route-station--${id}`).click();
    await expect(section).toHaveAttribute("data-active-chapter", id, { timeout: 5_000 });
  }
});

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
