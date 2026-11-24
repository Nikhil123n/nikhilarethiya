import { expect, test, type Locator } from "@playwright/test";

async function transformOf(locator: Locator) {
  return locator.evaluate((element) => getComputedStyle(element).transform);
}

async function positionOf(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height };
  });
}

test.describe("Living workbench foundation", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });
  test.beforeEach(async ({ page }) => { await page.emulateMedia({ reducedMotion: "no-preference" }); });

  test("keeps a button's hit target fixed while its paper responds", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const action = page.getByRole("link", { name: "View Projects", exact: true });
    const before = await positionOf(action);
    await action.hover({ position: { x: 3, y: 3 } });
    const displacement = await action.evaluate((element, origin) => new Promise<number>((resolve) => {
      let frames = 0;
      let largest = 0;
      const sample = () => {
        const rect = element.getBoundingClientRect();
        largest = Math.max(largest, Math.abs(rect.x - origin.x), Math.abs(rect.y - origin.y));
        if (++frames === 24) resolve(largest);
        else requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }), before);
    expect(displacement).toBeLessThan(0.3);
    const surface = action.locator("[data-button-surface]");
    await expect(surface).toBeVisible();
    const active = await transformOf(surface);
    await page.mouse.move(10, 10);
    await expect.poll(() => transformOf(surface)).not.toBe(active);
  });

  test("moves pinned paper within a stable frame and attachment", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-hero-motion]")).toHaveAttribute("data-hero-motion", "settled");
    const card = page.locator(".hero-plan-card");
    const paper = card.locator("[data-paper-surface]");
    const pin = page.locator(".hero-note-anchor > .plan-note__pin");
    const frame = await positionOf(card);
    const attachment = await positionOf(pin);
    const paperBounds = await positionOf(paper);
    const resting = await transformOf(paper);
    await card.hover({ position: { x: frame.width - 12, y: frame.height - 12 } });
    await expect.poll(() => transformOf(paper)).not.toBe(resting);
    const movedPaper = await positionOf(paper);
    expect(Math.abs(movedPaper.x - paperBounds.x)).toBeLessThan(8);
    expect(Math.abs(movedPaper.y - paperBounds.y)).toBeLessThan(8);
    expect(await positionOf(card)).toEqual(frame);
    expect(await positionOf(pin)).toEqual(attachment);
    const tilted = await transformOf(paper);
    await card.hover({ position: { x: 12, y: frame.height - 12 } });
    await expect.poll(() => transformOf(paper)).not.toBe(tilted);
    await page.mouse.move(10, 10);
    await expect.poll(() => transformOf(paper)).toBe(resting);
  });

  test("settles active pointer motion when reduced motion changes", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-hero-motion]")).toHaveAttribute("data-hero-motion", "settled");
    const card = page.locator(".hero-plan-card");
    const paper = card.locator("[data-paper-surface]");
    const resting = await transformOf(paper);
    await card.hover({ position: { x: 15, y: 100 } });
    await expect.poll(() => transformOf(paper)).not.toBe(resting);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => transformOf(paper)).toBe(resting);
    await card.hover({ position: { x: 180, y: 80 } });
    expect(await transformOf(paper)).toBe(resting);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const replayed = await page.locator("[data-hero-motion]").evaluate((element) => new Promise<boolean>((resolve) => {
      let frames = 0;
      let played = false;
      const sample = () => {
        played ||= element.getAttribute("data-hero-motion") === "playing";
        if (++frames === 24) resolve(played);
        else requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }));
    expect(replayed, "changing a preference must not replay the one-time entrance").toBe(false);
    await card.hover({ position: { x: 30, y: 100 } });
    await expect.poll(() => transformOf(paper)).not.toBe(resting);
  });

  test("keeps keyboard feedback visible and native navigation immediate", async ({ page }) => {
    await page.goto("/");
    const action = page.getByRole("link", { name: "View Projects", exact: true });
    const before = await positionOf(action);
    await action.focus();
    await expect(action).toBeFocused();
    expect(await action.evaluate((element) => getComputedStyle(element).outlineStyle)).not.toBe("none");
    expect(await positionOf(action)).toEqual(before);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator("#projects")).toBeFocused();
  });
});

test.describe("Living workbench fallbacks", () => {
  test("keeps narrow hero note text inside its paper", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto("/");
    await expect(page.locator("[data-hero-motion]")).toHaveAttribute("data-hero-motion", "settled");
    const noteWidths = await page.locator(".hero .plan-note .certification-copy").evaluateAll((notes) =>
      notes.map((note) => ({ content: note.scrollWidth, paper: note.clientWidth })),
    );
    for (const width of noteWidths) expect(width.content).toBeLessThanOrEqual(width.paper);
    expect(await page.locator("#home").evaluate((hero) => hero.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("touch navigation leaves no sticky paper response", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto(new URL("/", test.info().project.use.baseURL).href);
    const action = page.getByRole("link", { name: "View Projects", exact: true });
    const surface = action.locator("[data-button-surface]");
    await expect(surface).toBeVisible();
    const resting = await transformOf(surface);
    await action.tap();
    await expect(page).toHaveURL(/#projects$/);
    await expect.poll(() => transformOf(surface)).toBe(resting);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await context.close();
  });

  test("hero content and native links work without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto(new URL("/", test.info().project.use.baseURL).href);
    await expect(page.locator("#hero-title")).toBeVisible();
    await expect(page.locator(".hero-description")).toBeVisible();
    await expect(page.locator(".hero-avatar")).toBeVisible();
    for (const label of ["View Projects", "Browse Sketchbook", "Contact Me"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await page.getByRole("link", { name: "View Projects", exact: true }).click();
    await expect(page).toHaveURL(/#projects$/);
    await context.close();
  });
});
