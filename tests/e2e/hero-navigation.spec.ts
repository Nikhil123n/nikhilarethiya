import { expect, test, type Page } from "@playwright/test";

type ScrollSample = { t: number; y: number };
type ProbeWindow = Window & { heroScrollSamples?: ScrollSample[] };

test.use({ viewport: { width: 1440, height: 1000 } });

async function prepareHero(page: Page, reducedMotion: "reduce" | "no-preference" = "no-preference") {
  await page.emulateMedia({ reducedMotion });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator("[data-hero-motion]")).toHaveAttribute("data-hero-motion", "settled");
  await page.evaluate(() => document.fonts.ready);
  return page.locator("#about").evaluate((section) => {
    const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    return Math.round(section.getBoundingClientRect().top + scrollY - margin - padding);
  });
}

async function recordClick(page: Page) {
  await page.locator(".hero-page-turn").evaluate((link) => {
    link.addEventListener("click", () => {
      const samples: ScrollSample[] = [];
      (window as ProbeWindow).heroScrollSamples = samples;
      const start = performance.now();
      const sample = () => {
        samples.push({ t: performance.now() - start, y: scrollY });
        if (performance.now() - start < 1400) requestAnimationFrame(sample);
      };
      sample();
    }, { once: true });
  });
}

for (const input of ["click", "click during wheel", "Enter"] as const) {
  test(`hero story link scrolls progressively to About with ${input}`, async ({ page }, testInfo) => {
    const destination = await prepareHero(page);
    const link = page.getByRole("link", { name: /There[’']s a story behind the code/ });
    await recordClick(page);
    if (input === "click during wheel") {
      await page.mouse.move(900, 600);
      await page.mouse.wheel(0, 180);
      await page.waitForTimeout(70);
      // Click while inertia is active; locator.click's stability wait would hide the bug.
      const box = await link.boundingBox();
      if (!box) throw new Error("Hero story link is missing");
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    } else if (input === "Enter") {
      await link.focus();
      await page.keyboard.press("Enter");
    } else await link.click();

    await expect(page).toHaveURL(/#about$/);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -0.5); // ±1.6px: engines round sub-pixel scroll differently
    await page.waitForTimeout(1450);
    const samples = await page.evaluate(() => (window as ProbeWindow).heroScrollSamples ?? []);
    await testInfo.attach("hero-scroll-trajectory", { body: JSON.stringify(samples), contentType: "application/json" });
    expect(samples.length).toBeGreaterThan(0);
    const start = samples[0].y;
    const intermediate = samples.filter(({ y }) => y > start + 20 && y < destination - 20);
    expect(intermediate.length, "the journey must contain visible intermediate positions").toBeGreaterThan(3);
    expect(intermediate.at(-1)!.t - intermediate[0].t, "avoid an instant anchor jump").toBeGreaterThan(200);
    expect(samples.every((sample, index) => index === 0 || sample.y >= samples[index - 1].y - 2), "no jump then reverse").toBe(true);
    await expect(page.locator("#about")).toBeFocused();
  });
}

test("hero story link preserves reduced-motion navigation and focus", async ({ page }) => {
  const destination = await prepareHero(page, "reduce");
  await recordClick(page);
  await page.getByRole("link", { name: /There[’']s a story behind the code/ }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -0.5); // ±1.6px: engines round sub-pixel scroll differently
  await expect(page.locator("#about")).toBeFocused();
  await page.waitForTimeout(300);
  const samples = await page.evaluate(() => (window as ProbeWindow).heroScrollSamples ?? []);
  expect(samples.length).toBeGreaterThan(0);
  expect(samples.some(({ y }) => y > 20 && y < destination - 20)).toBe(false);
});

test("hero story link keeps history and lets Back interrupt its scroll", async ({ page }) => {
  await prepareHero(page);
  const before = await page.evaluate(() => history.length);
  await page.getByRole("link", { name: /There[’']s a story behind the code/ }).click();
  await expect(page).toHaveURL(/#about$/);
  expect(await page.evaluate(() => history.length)).toBe(before + 1);
  await page.waitForTimeout(180);
  await page.goBack();
  await expect(page).not.toHaveURL(/#about$/);
  await page.waitForTimeout(1100);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
});

test("hero story link remains a working anchor without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 1000 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/", test.info().project.use.baseURL).href);
    await page.getByRole("link", { name: /There[’']s a story behind the code/ }).click();
    await expect(page).toHaveURL(/#about$/);
    await expect.poll(() => page.locator("#about").evaluate((section) => section.getBoundingClientRect().top)).toBeLessThan(150);
  } finally { await context.close(); }
});

test("shared anchor scrolling lands on the Experience tab without a hash-correction jump", async ({ page }) => {
  await prepareHero(page);
  const experience = page.locator("#experience");
  const destination = await experience.evaluate((section) => Math.round(
    section.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(section).scrollMarginTop) || 0),
  ));
  await page.locator('.tab-nav a[href="#experience"]').click();
  await expect(page).toHaveURL(/#experience$/);
  await expect(experience).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -0.5); // ±1.6px: engines round sub-pixel scroll differently
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(destination);
  await expect(experience.locator(".pin-spacer")).toHaveCount(1);
});

test("reusing the hero story hash does not add duplicate history entries", async ({ page }) => {
  const destination = await prepareHero(page);
  const link = page.getByRole("link", { name: /There[’']s a story behind the code/ });
  await link.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -0.5); // ±1.6px: engines round sub-pixel scroll differently
  const historyLength = await page.evaluate(() => history.length);
  await page.mouse.wheel(0, -2000);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await link.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(destination, -0.5); // ±1.6px: engines round sub-pixel scroll differently
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
});

test("modified hero link clicks keep the current page in place", async ({ page, context }) => {
  await prepareHero(page);
  const popupPromise = context.waitForEvent("page");
  await page.getByRole("link", { name: /There[’']s a story behind the code/ }).click({ modifiers: ["Control"] });
  const popup = await popupPromise;
  try {
    await popup.waitForURL(/#about$/);
    await page.waitForTimeout(1100);
    expect(new URL(page.url()).hash).toBe("");
    expect(await page.evaluate(() => scrollY)).toBe(0);
  } finally { await popup.close(); }
});
