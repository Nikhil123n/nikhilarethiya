import { expect, test, type Locator, type Page } from "@playwright/test";

// Experience concept B on its lab page: one drafting sheet that each chapter extends.
const PAGE = "/lab/experience/one-system";
const IDS = ["nic", "sndl", "un", "hive"];

async function openStory(page: Page, query = "") {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(`${PAGE}${query}`, { waitUntil: "networkidle" });
  const story = page.locator("#one-system");
  await expect(story).toHaveAttribute("data-hydrated", "true");
  return { story, errors };
}

/** Rendered opacity: the element's own opacity times every ancestor's. */
function effectiveOpacity(locator: Locator) {
  return locator.evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    return opacity;
  });
}

/** How much of a layer is still undrawn: 0 fully inked, 1 blank. */
function undrawn(layer: Locator) {
  return layer.locator(".os-draw").evaluateAll((paths) =>
    Math.max(...paths.map((path) => Number.parseFloat(getComputedStyle(path).strokeDashoffset) || 0)),
  );
}

async function storyBounds(story: Locator) {
  return story.evaluate((section) => {
    const spacer = section.querySelector(".pin-spacer")!;
    return { start: section.getBoundingClientRect().top + scrollY, length: spacer.getBoundingClientRect().height - innerHeight };
  });
}

test("loads without console errors, stays out of search and links back to the concepts", async ({ page }) => {
  const { errors } = await openStory(page, "?motion=full");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("link", { name: /All three concepts/ })).toHaveAttribute("href", "/lab/experience");
  await expect(page.locator(".one-system-sheet figcaption")).toContainText("708 districts modernized");
  expect(errors).toEqual([]);
});

test.describe("pinned drafting sheet", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  test("inks each chapter's layer with its card complete; earlier layers recede to pencil", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { story, errors } = await openStory(page, "?motion=full");
    await expect(story).toHaveAttribute("data-layout", "pinned");
    await expect(page.locator(".pin-spacer")).toHaveCount(1);

    const bounds = await storyBounds(story);
    const sheetLayer = (id: string) => story.locator(`.one-system-sheet .os-layer[data-experience-id="${id}"]`);
    const scrollTo = (progress: number) =>
      page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), bounds.start + bounds.length * progress);

    for (const [index, id] of IDS.entries()) {
      await scrollTo(0.2 + index * 0.2);
      await expect(story).toHaveAttribute("data-active-chapter", id);

      const card = story.locator(`.one-system-chapter[data-experience-id="${id}"]`);
      await expect.poll(() => effectiveOpacity(card)).toBeGreaterThan(0.95);
      for (const detail of [".one-system-metric", ".one-system-impact", ".one-system-tags", ".one-system-takeaway"]) {
        await expect(card.locator(detail)).toBeInViewport({ ratio: 1 });
      }

      const current = sheetLayer(id);
      await expect(current).toHaveAttribute("data-state", "ink");
      await expect.poll(() => undrawn(current)).toBeLessThan(0.02);
      await expect.poll(() => effectiveOpacity(current.locator(".os-fade"))).toBeGreaterThan(0.95);
      for (const earlier of IDS.slice(0, index)) {
        await expect(sheetLayer(earlier)).toHaveAttribute("data-state", "pencil");
        await expect.poll(() => effectiveOpacity(sheetLayer(earlier))).toBeLessThan(0.5);
      }
      for (const later of IDS.slice(index + 1)) {
        await expect(sheetLayer(later)).toHaveAttribute("data-state", "hidden");
        expect(await undrawn(sheetLayer(later))).toBeGreaterThan(0.98);
      }
    }

    // Synthesis: the whole sheet returns to ink and the closing note is complete.
    await scrollTo(0.99);
    await expect(story).toHaveAttribute("data-active-chapter", "synthesis");
    for (const id of IDS) await expect.poll(() => effectiveOpacity(sheetLayer(id))).toBeGreaterThan(0.95);
    await expect.poll(() => undrawn(story.locator(".one-system-sheet .os-layer--synthesis"))).toBeLessThan(0.02);
    const synthesis = story.locator(".one-system-synthesis");
    await expect.poll(() => effectiveOpacity(synthesis)).toBeGreaterThan(0.95);
    await expect(synthesis).toBeInViewport({ ratio: 1 });
    expect(errors).toEqual([]);
  });

  test("navigating away and back, or resizing across the pin query, leaves exactly one pin", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { story } = await openStory(page, "?motion=full");
    await expect(story).toHaveAttribute("data-layout", "pinned");

    await page.getByRole("link", { name: /All three concepts/ }).click();
    await expect(page).toHaveURL(/\/lab\/experience(\?|$)/);
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await page.goBack();
    await expect(page.locator("#one-system")).toHaveAttribute("data-layout", "pinned");
    await expect(page.locator(".pin-spacer")).toHaveCount(1);

    await page.setViewportSize({ width: 1100, height: 800 });
    await expect(page.locator("#one-system")).toHaveAttribute("data-layout", "natural");
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(page.locator("#one-system")).toHaveAttribute("data-layout", "pinned");
    await expect(page.locator(".pin-spacer")).toHaveCount(1);
  });
});

test("reduced motion shows every chapter and the finished sheet in natural flow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const { story } = await openStory(page, "?motion=reduce");

  await expect(story).toHaveAttribute("data-reduced-motion", "true");
  await expect(story).toHaveAttribute("data-layout", "natural");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);

  const chapters = story.locator(".one-system-chapter");
  await expect(chapters).toHaveCount(4);
  for (const [index, chapter] of (await chapters.all()).entries()) {
    await expect(chapter.locator(".one-system-card")).toBeVisible();
    await expect(chapter.locator(".one-system-step")).toBeVisible();
    expect(await effectiveOpacity(chapter)).toBe(1);
    // Each chapter's sheet shows its own layer in ink and nothing drawn after it.
    await expect(chapter.locator(`.os-layer[data-experience-id="${IDS[index]}"]`)).toHaveAttribute("data-state", "ink");
    await expect(chapter.locator('.os-layer[data-state="hidden"]')).toHaveCount(4 - index);
  }

  const sheetLayers = story.locator(".one-system-sheet .os-layer");
  await expect(sheetLayers).toHaveCount(5);
  for (const layer of await sheetLayers.all()) {
    await expect(layer).toHaveAttribute("data-state", "ink");
    expect(await undrawn(layer)).toBe(0);
  }
  await expect(story.locator(".one-system-synthesis")).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } });

  test("every chapter, the synthesis and the finished sheet are readable", async ({ page }) => {
    await page.goto(PAGE);
    const story = page.locator("#one-system");
    await expect(story).toHaveAttribute("data-layout", "natural");
    await expect(story.locator(".one-system-card")).toHaveCount(4);
    for (const card of await story.locator(".one-system-card").all()) await expect(card).toBeVisible();
    await expect(story.locator(".one-system-synthesis")).toBeVisible();
    await expect(story.locator(".one-system-sheet")).toBeVisible();
  });
});

test("has no horizontal overflow on a 390px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { story } = await openStory(page);

  await expect(story).toHaveAttribute("data-layout", "natural");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});
