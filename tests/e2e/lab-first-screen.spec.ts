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
  test(`Projects tab lands on its heading, with cards 2-5 side by side, at ${viewport.width}x${viewport.height}`, async ({ page }) => {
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

    // Link-Shrink spans the row; every later card shares a row with its neighbour.
    const boxes = await page.locator(".project-folio-wrap").evaluateAll((wraps) => wraps.map((wrap) => wrap.getBoundingClientRect().toJSON()));
    expect(boxes[1].top).toBe(boxes[2].top);
    expect(boxes[3].top).toBe(boxes[4].top);
    expect(boxes[2].left).toBeGreaterThan(boxes[1].right);
    expect(boxes[0].width).toBeGreaterThan(boxes[1].width * 1.8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

test("Run sketch changes only the numbered step line beside its button", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=full", { waitUntil: "networkidle" });
  const project = page.locator("#project-dail-living-case-graph");
  await project.scrollIntoViewIfNeeded();
  await expect(project.locator(".project-diagram figcaption")).toBeHidden();
  const height = await project.evaluate((card) => card.getBoundingClientRect().height);
  await project.getByRole("button", { name: /Run sketch/ }).click({ timeout: 5_000 });
  await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
  const status = project.locator(".project-sketch__status");
  await expect(status).toHaveAttribute("data-step", "1");
  await expect(status).toHaveText("Source rows become connected records.");
  expect(await status.evaluate((line) => getComputedStyle(line, "::before").content)).toBe('"1."');
  await expect(status).toHaveAttribute("data-step", "2", { timeout: 3_000 });
  await expect(project.locator(".project-sketch__steps")).toBeHidden();
  expect(await project.evaluate((card) => card.getBoundingClientRect().height)).toBe(height);
});

test("each card's proof point sits in its description, underlined", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const marks = page.locator("#project-dail-living-case-graph .project-description-mark");
  await expect(marks).toHaveText(["litigation spreadsheets", "3,732 relationships", "Neo4j knowledge graph"]);
  await expect(page.locator(".project-folio__evidence").first()).toBeHidden();
  for (const card of await page.locator(".project-folio").all()) {
    await expect(card.locator(".project-description-mark")).toHaveCount(3);
  }
});

test("technology chips use the deployed Patrick Hand tag frame", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const chip = page.locator("#project-dail-living-case-graph .project-folio__technologies li").first();
  const style = await chip.evaluate((item) => ({
    size: getComputedStyle(item).fontSize,
    family: getComputedStyle(item).fontFamily,
    frame: getComputedStyle(item, "::before").backgroundImage,
  }));
  expect(style.size).toBe("17px");
  expect(style.family).toMatch(/Patrick/i);
  expect(style.frame).toContain("sketch-tech-tag-frame.png");
});

test("with reduced motion, Show steps still opens the step list", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const project = page.locator("#project-medical-document-ai-rag");
  await project.getByRole("button", { name: /Show steps/ }).click();
  await expect(project.locator(".project-sketch__steps")).toBeVisible();
  await expect(project.locator(".project-sketch__steps li")).toHaveCount(4);
});

test("technologies are separate chips, with no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const chips = page.locator("#project-dail-living-case-graph .project-folio__technologies li");
  await expect(chips).toHaveCount(6);
  const slashes = await chips.evaluateAll((items) => items.map((item) => getComputedStyle(item, "::after").content));
  for (const slash of slashes) expect(slash).toBe("none");
  expect(await chips.first().evaluate((item) => getComputedStyle(item).fontSize)).toBe("15px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
