import { expect, test, type Page } from "@playwright/test";

const LAB = "/lab/experience";

async function openLab(page: Page, query = "") {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(`${LAB}${query}`, { waitUntil: "networkidle" });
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

test("loads the review page without console errors and keeps it out of search", async ({ page }) => {
  const { experience, errors } = await openLab(page, "?motion=full");

  await expect(experience).toHaveAttribute("data-variant", "polished");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("link", { name: /Back to the home page/ })).toHaveAttribute("href", "/");
  expect(errors).toEqual([]);
});

test("the home page keeps the original Experience variant", async ({ page }) => {
  await page.goto("/?motion=full", { waitUntil: "networkidle" });
  const experience = page.locator("#experience");
  await expect(experience).toHaveAttribute("data-hydrated", "true");
  expect(await experience.getAttribute("data-variant")).toBeNull();
  await expect(experience.locator(".experience-route-station-note, .experience-road-artifact--ghost")).toHaveCount(0);
});

test.describe("polished pinned story", () => {
  test.use({ viewport: { width: 1440, height: 1000 } });

  const checkpoints = [
    { id: "nic", progress: 0.05, details: [".experience-impact", ".experience-tags", ".experience-nic-key-impact"] },
    { id: "sndl", progress: 0.4, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
    { id: "un", progress: 0.6, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
    { id: "hive", progress: 0.8, details: [".experience-story-metric", ".experience-impact", ".experience-takeaway"] },
  ];

  test("shows each chapter card complete, with its details, at every checkpoint", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const { experience, errors } = await openLab(page, "?motion=full");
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
  const { experience } = await openLab(page, "?motion=reduce");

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
  const { experience } = await openLab(page);

  await expect(experience.locator(".pin-spacer")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});

test("presents three concept storyboards with six frames each and truthful dates", async ({ page }) => {
  await openLab(page, "?motion=reduce");

  const concepts = page.locator(".experience-concept");
  await expect(concepts).toHaveCount(3);
  for (const concept of await concepts.all()) {
    await expect(concept.locator(".experience-concept-frame")).toHaveCount(6);
  }
  await expect(page.locator(".experience-concept-pick")).toHaveCount(1);

  // Calendar months count from Jan 2023: HIVE runs May–Dec 2025 and overlaps UN (May–Aug 2025).
  const calendar = page.locator('[data-concept="honest-calendar"] .experience-concept-frame').first();
  const range = async (id: string) => {
    const bar = calendar.locator(`.ec-bar[data-experience-id="${id}"]`);
    return [Number(await bar.getAttribute("data-start")), Number(await bar.getAttribute("data-end"))];
  };
  expect(await range("nic")).toEqual([0, 18]);
  expect(await range("un")).toEqual([28, 32]);
  expect(await range("hive")).toEqual([28, 36]);
});
