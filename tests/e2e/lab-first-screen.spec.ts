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

for (const viewport of [
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
  { width: 1536, height: 750 },
  { width: 1512, height: 860 },
]) {
  test(`contact fits one ${viewport.width}x${viewport.height} screen when its tab is used`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    await page.locator('.tab-nav a[href="#contact"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("contact")!.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
    const bottoms = await page.evaluate(() =>
      [".contact-copy", ".contact-copy-control", ".contact-form-wrap"].map((s) => document.querySelector(s)!.getBoundingClientRect().bottom),
    );
    for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height);
    await expect(page.locator("#contact .contact-link")).toHaveCount(4);
    await expect(page.locator(".correspondence-signature")).toBeVisible();
  });
}

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
