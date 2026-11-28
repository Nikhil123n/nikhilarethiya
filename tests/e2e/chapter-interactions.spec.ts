import { expect, test, type Page } from "@playwright/test";

const finalStats = ["2+", "10+", "5+", "1000+", "24/7"];
const statValues = (page: Page) => page.locator("#about .stat-card strong").allTextContents();

async function configuredEmailLink(page: Page) {
  const link = page.locator('#contact .contact-link[href^="mailto:"]');
  if (await link.count() === 0) {
    await expect(page.getByRole("button", { name: "Copy email address", exact: true })).toHaveCount(0);
    test.skip(true, "Copy email is only available when PUBLIC_CONTACT_EMAIL is configured.");
  }
  return link;
}

test("reduced motion shows final statistics before entry and after revisiting", async ({ page }) => {
  await page.goto("/?motion=reduce");
  await expect.poll(() => statValues(page)).toEqual(finalStats);
  await expect(page.locator("#about")).toHaveAttribute("data-count-state", "complete");
  const accessibleStats = await page.locator("#about .stats-grid").ariaSnapshot();
  for (const value of finalStats) expect(accessibleStats).toContain(value);
  await page.locator("#about").scrollIntoViewIfNeeded();
  await page.locator("#projects").scrollIntoViewIfNeeded();
  await page.locator("#about").scrollIntoViewIfNeeded();
  expect(await statValues(page)).toEqual(finalStats);
});

test("completed statistics remain settled beyond the former replay interval", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-11-22T12:00:00") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-11-22T13:00:00"));
  await page.locator("#about .stats-grid").scrollIntoViewIfNeeded();
  await page.clock.runFor(2_400);
  await expect.poll(() => statValues(page)).toEqual(finalStats);
  await page.clock.fastForward(35_000);
  await expect(page.locator("#about")).toHaveAttribute("data-count-cycle", "0");
  expect(await statValues(page)).toEqual(finalStats);
});

test("mobile statistics start their only count when the cards enter view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install({ time: new Date("2026-11-22T12:00:00") });
  await page.goto("/");
  await page.clock.pauseAt(new Date("2026-11-22T13:00:00"));

  const about = page.locator("#about");
  const grid = page.locator("#about .stats-grid");
  await about.evaluate((section) => section.scrollIntoView({ block: "start", behavior: "instant" }));
  await expect(grid).not.toBeInViewport();
  await page.clock.runFor(2_400);
  await expect(about).toHaveAttribute("data-count-state", "idle");
  expect(await statValues(page)).toEqual(finalStats);
  const beforeMotion = await grid.ariaSnapshot();
  for (const value of finalStats) expect(beforeMotion).toContain(value);

  await grid.evaluate((cards) => cards.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(about).toHaveAttribute("data-count-state", "counting");
  await page.clock.runFor(550);
  const countingProblems = Number.parseInt((await statValues(page))[3], 10);
  expect(countingProblems).toBeGreaterThan(0);
  expect(countingProblems).toBeLessThan(1000);
  expect(await grid.ariaSnapshot()).toBe(beforeMotion);
  await page.clock.runFor(2_000);
  await expect(about).toHaveAttribute("data-count-state", "complete");
  expect(await statValues(page)).toEqual(finalStats);
  await page.clock.fastForward(35_000);
  expect(await statValues(page)).toEqual(finalStats);
});

test("tool popovers open with the keyboard and link to an actual project", async ({ page }) => {
  await page.goto("/?motion=reduce");
  const toolkit = page.locator("#toolkit");
  await toolkit.getByRole("button", { name: /Python/ }).focus();
  await page.keyboard.press("Enter");
  const note = page.locator("#tool-icon-python");
  await expect(note).toBeVisible();
  const project = note.getByRole("link", { name: "Link-Shrink", exact: true });
  await expect(project).toHaveAttribute("href", "#project-link-shrink");
  await project.click();
  await expect(page).toHaveURL(/#project-link-shrink$/);
  await expect(page.locator("#project-link-shrink")).toBeInViewport();
  // A tool no project uses has no popover.
  await expect(toolkit.getByRole("button", { name: /^Java\b/ })).toHaveCount(0);
});

test("tool popovers and final statistics work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  expect(await statValues(page)).toEqual(finalStats);
  await page.locator("#toolkit").getByRole("button", { name: /Python/ }).click();
  await expect(page.locator("#tool-icon-python").getByRole("link", { name: "Link-Shrink", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy email address", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

test("phone toolkit keeps every tool and count in at most about 2.3 screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  const toolkit = page.locator("#toolkit");
  await expect(toolkit.locator(".toolkit-tool")).toHaveCount(19);
  await expect(toolkit.locator(".toolkit-tool-cue")).not.toHaveCount(0);
  const height = await toolkit.evaluate((section) => section.getBoundingClientRect().height);
  expect(height / 664).toBeLessThanOrEqual(2.3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`toolkit tools are coloured, name themselves on hover, and open projects in a floating note at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
    const toolkit = page.locator("#toolkit");
    expect(await toolkit.locator(".toolkit-tool-face svg").first().evaluate((icon) => getComputedStyle(icon).filter)).toBe("none");
    const python = toolkit.locator('.toolkit-tool[data-label="Python"]');
    await python.hover();
    await expect.poll(() => python.evaluate((tool) => getComputedStyle(tool, "::after").opacity)).toBe("1");
    expect(await python.evaluate((tool) => getComputedStyle(tool, "::after").content)).toBe('"Python"');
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

test("copy email confirms the actual clipboard write without claiming delivery", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (value: string) => { document.documentElement.dataset.copiedEmail = value; } },
    });
  });
  await page.goto("/");
  const emailLink = await configuredEmailLink(page);
  const email = (await emailLink.getAttribute("href"))!.slice("mailto:".length);
  const copy = page.getByRole("button", { name: "Copy email address", exact: true });
  await copy.click();
  await expect(page.locator("html")).toHaveAttribute("data-copied-email", email);
  await expect(page.locator("#contact .contact-copy-status")).toHaveText("Copied.");
  await expect(emailLink).toHaveAttribute("href", `mailto:${email}`);
  await expect(page.locator("#contact .contact-copy-status")).not.toContainText(/sent/i);
});

test("clipboard refusal offers a visible manual fallback", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async () => { throw new DOMException("Denied", "NotAllowedError"); } },
    });
  });
  await page.goto("/");
  const emailLink = await configuredEmailLink(page);
  await page.getByRole("button", { name: "Copy email address", exact: true }).click();
  await expect(page.locator("#contact .contact-copy-status")).toHaveText("Couldn’t copy here. Select the address instead.");
  await expect(emailLink).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy email address", exact: true })).toBeEnabled();
});

for (const motion of ["full", "reduce"] as const) {
  test(`Write me a note turns the letter over to a form and back (motion ${motion})`, async ({ page }) => {
    await page.goto(`/?motion=${motion}`, { waitUntil: "networkidle" });
    const card = page.locator(".note-flip");
    test.skip(await card.count() === 0, "The note card is only available when PUBLIC_CONTACT_EMAIL is configured.");
    await card.scrollIntoViewIfNeeded();
    await page.getByRole("link", { name: /Write me a note/ }).click();
    await expect(card).toHaveAttribute("data-flipped", "true");
    await expect(page.locator("input[name=name]")).toBeFocused();
    // The side facing away cannot be reached.
    expect(await page.locator(".note-flip__front").evaluate((face) => (face as HTMLElement).inert)).toBe(true);
    await expect(page.locator("form.note-flip__back input[name=email]")).toHaveAttribute("type", "email");
    await expect(page.locator("form.note-flip__back textarea[name=message]")).toHaveAttribute("required", "");
    await expect(page.locator(".note-form__trap")).toHaveAttribute("tabindex", "-1");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.getByRole("button", { name: "← Back to the letter" }).click();
    await expect(card).toHaveAttribute("data-flipped", "false");
    await expect(page.getByRole("link", { name: /Write me a note/ })).toBeFocused();
  });
}

test("without JavaScript, Write me a note stays an email link", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  const write = page.getByRole("link", { name: /Write me a note/ });
  test.skip(await write.count() === 0, "The note card is only available when PUBLIC_CONTACT_EMAIL is configured.");
  await expect(write).toHaveAttribute("href", /^mailto:/);
  await context.close();
});
