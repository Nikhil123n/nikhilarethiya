import { expect, test } from "@playwright/test";

test("chapter hover keeps its link target anchored", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const chapter = page.locator('.tab-nav a[href="#projects"]');
  const before = await chapter.boundingBox();
  if (!before) throw new Error("Project chapter tab is missing");
  await chapter.hover();
  await page.waitForTimeout(350);
  const after = await chapter.boundingBox();
  if (!after) throw new Error("Project chapter tab disappeared");
  expect(Math.abs(after.x - before.x)).toBeLessThan(0.5);
  expect(Math.abs(after.y - before.y)).toBeLessThan(0.5);
});

test("mobile chapter rail keeps the current chapter in view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  const current = page.locator('.tab-nav a[href="#contact"]');
  await expect(current).toHaveAttribute("aria-current", "location");
  await expect.poll(async () => {
    const tab = await current.boundingBox();
    const rail = await page.locator(".tab-nav").boundingBox();
    return Boolean(tab && rail && tab.x >= rail.x && tab.x + tab.width <= rail.x + rail.width);
  }).toBe(true);
  await current.focus();
  await expect(current).toBeFocused();
});
