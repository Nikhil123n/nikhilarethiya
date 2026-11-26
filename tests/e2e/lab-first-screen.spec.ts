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

for (const viewport of [{ width: 1366, height: 657 }, { width: 1440, height: 789 }, { width: 1536, height: 750 }, { width: 1512, height: 860 }]) {
  test(`projects show one whole card at a time on a ${viewport.width}x${viewport.height} screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    await page.locator('.tab-nav a[href="#projects"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
    const bottoms = await page.locator(".project-folio").evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().bottom));
    expect(bottoms).toHaveLength(5);
    for (const bottom of bottoms) expect(bottom).toBeLessThanOrEqual(viewport.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("a project index tab slides the strip to that project with full motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 789 });
  await page.goto("/lab/first-screen?motion=full", { waitUntil: "networkidle" });
  await page.locator('.tab-nav a[href="#projects"]').click();
  await page.locator('.project-index a[href="#project-medical-document-ai-rag"]').click();
  await expect.poll(() => page.evaluate(() => {
    const strip = document.querySelector(".project-folios")!.getBoundingClientRect();
    return Math.round(document.getElementById("project-medical-document-ai-rag")!.getBoundingClientRect().left - strip.left);
  }), { timeout: 4000 }).toBeLessThanOrEqual(6);
  await expect(page.locator("#project-medical-document-ai-rag")).toBeFocused();
});

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
