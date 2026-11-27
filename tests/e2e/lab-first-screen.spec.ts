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

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
