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

test("Projects ends with View all projects and the two paper notes", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const footer = page.locator(".project-notebook__footer--notes");
  await expect(footer.getByRole("link", { name: /View all projects/ })).toHaveAttribute("href", /github\.com\/Nikhil123n/);
  await expect(footer.locator(".project-footer-note--yellow")).toHaveText(/Engineer by profession,\s*creator by passion\./);
  await expect(footer.getByRole("link", { name: "Let's build something awesome!" })).toHaveAttribute("href", "#contact");
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`toolkit tools open their projects in a floating note at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    const toolkit = page.locator("#toolkit");
    // Icons show their real colours.
    expect(await toolkit.locator(".toolkit-tool-face svg").first().evaluate((icon) => getComputedStyle(icon).filter)).toBe("none");
    const height = await toolkit.evaluate((section) => section.getBoundingClientRect().height);
    await toolkit.getByRole("button", { name: /Python/ }).click();
    const note = page.locator("#tool-icon-python");
    await expect(note).toBeVisible();
    await expect(note.getByRole("link")).toHaveText(["Link-Shrink", "DAIL Living Case Graph"]);
    // The note floats: the chapter keeps its height, and the note stays on screen.
    expect(await toolkit.evaluate((section) => section.getBoundingClientRect().height)).toBe(height);
    const box = await note.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
    await page.keyboard.press("Escape");
    await expect(note).toBeHidden();
  });
}

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
