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

const laptops = [
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
  { width: 1536, height: 750 },
  { width: 1512, height: 860 },
];

const chapters = [
  { id: "toolkit", parts: [".toolkit-ledger", ".certifications-showcase"], count: ".toolkit-tool", expected: 19 },
  { id: "education", parts: [".education-records", ".education-margin"], count: ".education-record", expected: 2 },
];

for (const viewport of laptops) {
  for (const chapter of chapters) {
    test(`${chapter.id} fits one ${viewport.width}x${viewport.height} screen when its tab is used`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
      await page.locator(`.tab-nav a[href="#${chapter.id}"]`).click();
      await expect.poll(() => page.evaluate((id) => Math.round(document.getElementById(id)!.getBoundingClientRect().top), chapter.id)).toBeLessThanOrEqual(2);
      const bottoms = await page.evaluate((parts) => parts.map((s) => document.querySelector(s)!.getBoundingClientRect().bottom), chapter.parts);
      for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height + 1);
      await expect(page.locator(`#${chapter.id} ${chapter.count}`)).toHaveCount(chapter.expected);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
}

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
