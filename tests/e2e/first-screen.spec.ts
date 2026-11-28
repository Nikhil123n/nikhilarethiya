import { expect, test } from "@playwright/test";

// Laptop first-screen fit on the home page: the hero and About each fit one screen at
// common 14-16" laptop inner sizes.

const laptops = [
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
  { width: 1536, height: 750 },
  { width: 1512, height: 860 },
];

for (const viewport of laptops) {
  test(`hero shows its actions and both desk notes on a ${viewport.width}x${viewport.height} first screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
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
    await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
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
  await page.goto("/?motion=full", { waitUntil: "networkidle" });
  await page.locator('.tab-nav a[href="#about"]').click();
  await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("about")!.getBoundingClientRect().top)), { timeout: 4000 }).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => document.querySelector(".stats-grid")!.getBoundingClientRect().bottom)).toBeLessThanOrEqual(657);
});

const chapters = [
  { id: "toolkit", parts: [".toolkit-ledger", ".certifications-showcase"], count: ".toolkit-tool", expected: 19 },
  { id: "education", parts: [".education-records", ".education-margin"], count: ".education-record", expected: 2 },
];

for (const viewport of laptops) {
  for (const chapter of chapters) {
    test(`${chapter.id} fits one ${viewport.width}x${viewport.height} screen when its tab is used`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
      await page.locator(`.tab-nav a[href="#${chapter.id}"]`).click();
      await expect.poll(() => page.evaluate((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().top), chapter.id)).toBeLessThanOrEqual(2);
      const bottoms = await page.evaluate((parts) => parts.map((s) => document.querySelector(s)!.getBoundingClientRect().bottom), chapter.parts);
      for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height + 1);
      await expect(page.locator(`#${chapter.id} ${chapter.count}`)).toHaveCount(chapter.expected);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}

test("the hero names the field first, then a line of voice", async ({ page }) => {
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  await expect(page.locator(".hero-role")).toContainText("Data. Backend. AI infrastructure.");
  await expect(page.locator(".hero-voice")).toHaveText("I build the systems, then explain them clearly.");
});
