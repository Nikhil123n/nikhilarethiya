import { expect, test, type Page } from "@playwright/test";

// The polished Experience story on the home page: pencil underdrawing, dated stops and
// chapter cards that arrive complete.
async function openHome(page: Page, query = "") {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(`/${query}`, { waitUntil: "networkidle" });
  const experience = page.locator("#experience");
  await expect(experience).toHaveAttribute("data-hydrated", "true");
  return { experience, errors };
}

/** Rendered opacity: the element's own opacity times every ancestor's. */
function effectiveOpacity(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    return opacity;
  });
}

test("home Experience draws the route underdrawing and dated stops", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const { experience } = await openHome(page, "?motion=full");
  await expect(experience.locator(".experience-road-artifact--ghost")).toHaveCount(1);
  await expect(experience.locator(".experience-route-station-note")).toHaveCount(4);
});

test.describe("polished pinned story", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  const checkpoints = [
    { id: "nic", progress: 0.05, details: [".experience-impact", ".experience-tags", ".experience-key-impact"] },
    { id: "sndl", progress: 0.4, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
    { id: "un", progress: 0.6, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
    { id: "hive", progress: 0.8, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
  ];

  test("shows each chapter card complete, with its details, at every checkpoint", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { experience, errors } = await openHome(page, "?motion=full");
    await expect(experience).toHaveAttribute("data-layout", "pinned");
    await expect(experience.locator(".pin-spacer")).toHaveCount(1);

    const bounds = await experience.evaluate((section) => {
      const start = section.getBoundingClientRect().top + scrollY;
      const spacer = section.querySelector(".pin-spacer")!;
      return { start, length: spacer.getBoundingClientRect().height - innerHeight };
    });

    for (const { id, progress, details } of checkpoints) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), bounds.start + bounds.length * progress);
      await expect(experience).toHaveAttribute("data-active-chapter", id);

      const card = `.experience-stop-callout[data-experience-id="${id}"]`;
      await expect.poll(() => effectiveOpacity(page, card)).toBeGreaterThan(0.95);
      for (const detail of details) {
        const selector = `${card} ${detail}`;
        await expect(page.locator(selector)).toBeInViewport();
        await expect.poll(() => effectiveOpacity(page, selector)).toBeGreaterThan(0.95);
      }
    }

    // Details are never faded separately from their card, so no card is half blank.
    const detailOpacities = await experience.locator(
      ".experience-story-metric, .experience-impact, .experience-tags, .experience-takeaway",
    ).evaluateAll((elements) => elements.map((element) => getComputedStyle(element).opacity));
    expect(new Set(detailOpacities)).toEqual(new Set(["1"]));
    expect(errors).toEqual([]);
  });
});

test("reduced motion shows all four chapters in natural flow without a pin spacer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const { experience } = await openHome(page, "?motion=reduce");

  await expect(experience).toHaveAttribute("data-reduced-motion", "true");
  await expect(experience).toHaveAttribute("data-layout", "natural");
  await expect(experience.locator(".pin-spacer")).toHaveCount(0);
  const cards = experience.locator(".experience-stop-callout");
  await expect(cards).toHaveCount(4);
  for (const card of await cards.all()) {
    await expect(card).toBeVisible();
    expect(await card.evaluate((element) => getComputedStyle(element.parentElement!).opacity)).toBe("1");
  }
});

test("has no horizontal overflow on a 390px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { experience } = await openHome(page);

  await expect(experience.locator(".pin-spacer")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});


test("in the pinned story a road stop opens its chapter", async ({ page }) => {
  await page.setViewportSize({ width: 1512, height: 860 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?motion=full", { waitUntil: "networkidle" });
  await page.locator('.tab-nav a[href="#experience"]').click();
  const section = page.locator("#experience");
  await expect(section).toHaveAttribute("data-layout", "pinned");
  await expect(section).toHaveAttribute("data-active-chapter", "nic", { timeout: 5_000 });
  for (const id of ["un", "sndl", "hive", "nic"]) {
    await page.locator(`a.experience-route-station--${id}`).click();
    await expect(section).toHaveAttribute("data-active-chapter", id, { timeout: 5_000 });
  }
});
