import { expect, test } from "@playwright/test";

// Review page /lab/first-screen: the home page with a first-screen hero and a compact
// phone toolkit. These checks pin the two proposals' targets.

const laptops = [
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
  { width: 1536, height: 750 },
  { width: 1512, height: 860 },
];

for (const viewport of laptops) {
  test(`hero shows its actions and both desk notes on a ${viewport.width}x${viewport.height} first screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    const bottoms = await page.evaluate(() =>
      [".hero-actions", ".hero-settle--code", ".hero-note-anchor", ".hero-avatar"].map(
        (selector) => document.querySelector(selector)!.getBoundingClientRect().bottom,
      ),
    );
    for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height);
    await expect(page.locator(".hero-mantra")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

for (const viewport of laptops) {
  test(`About fits one ${viewport.width}x${viewport.height} screen when reached`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    await page.locator('.tab-nav a[href="#about"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("about")!.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
    const bottoms = await page.evaluate(() =>
      [".about-narrative", ".about-process", ".stats-grid"].map((s) => document.querySelector(s)!.getBoundingClientRect().bottom),
    );
    for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height);
    expect(await page.locator(".stats-grid strong").first().evaluate((e) => parseFloat(getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(28);
  });
}

test("the About tab lands the chapter at the top with full motion", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=full", { waitUntil: "networkidle" });
  await page.locator('.tab-nav a[href="#about"]').click();
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("about")!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => document.querySelector(".stats-grid")!.getBoundingClientRect().bottom)).toBeLessThanOrEqual(657);
});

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

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
