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
  { width: 1920, height: 1000 },
];

for (const viewport of laptops) {
  test(`Projects tab lands on its heading and cards 2-5 each fit a ${viewport.width}x${viewport.height} screen`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    await page.locator('.tab-nav a[href="#projects"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
    // "03 / Selected work" sits just below the top bar, not under a band of empty paper.
    const gap = await page.evaluate(() =>
      document.querySelector(".project-heading__kicker")!.getBoundingClientRect().top - document.querySelector(".topbar")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(30);

    const cards = page.locator(".project-folio");
    for (let index = 1; index < 5; index++) {
      const id = await cards.nth(index).getAttribute("id");
      await page.locator(`.project-index a[href="#${id}"]`).click();
      await expect.poll(() => cards.nth(index).evaluate((card) => Math.round(card.getBoundingClientRect().top))).toBe(100);
      const bottom = await cards.nth(index).evaluate((card) => card.getBoundingClientRect().bottom);
      expect(bottom).toBeLessThanOrEqual(viewport.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("Run sketch changes only the step line beside its button", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=full", { waitUntil: "networkidle" });
  const project = page.locator("#project-dail-living-case-graph");
  await project.scrollIntoViewIfNeeded();
  await expect(project.locator(".project-diagram figcaption")).toBeHidden();
  const height = await project.evaluate((card) => card.getBoundingClientRect().height);
  await project.getByRole("button", { name: /Run sketch/ }).click({ timeout: 5_000 });
  await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
  await expect(project.locator(".project-sketch__status")).not.toHaveText("Follow the idea through the system.");
  await expect(project.locator(".project-sketch__steps")).toBeHidden();
  expect(await project.evaluate((card) => card.getBoundingClientRect().height)).toBe(height);
});

test("with reduced motion, Show steps still opens the step list", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const project = page.locator("#project-medical-document-ai-rag");
  await project.getByRole("button", { name: /Show steps/ }).click();
  await expect(project.locator(".project-sketch__steps")).toBeVisible();
  await expect(project.locator(".project-sketch__steps li")).toHaveCount(4);
});

test("technologies are separate pencil-framed chips, with no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const chips = page.locator("#project-dail-living-case-graph .project-folio__technologies li");
  await expect(chips).toHaveCount(6);
  const styles = await chips.evaluateAll((items) =>
    items.map((item) => ({ frame: getComputedStyle(item).borderImageSource, slash: getComputedStyle(item, "::after").content })),
  );
  for (const style of styles) {
    expect(style.frame).toContain("pencil-box.svg");
    expect(style.slash).toBe("none");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
