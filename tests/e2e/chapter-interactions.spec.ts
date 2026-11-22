import { expect, test, type Page } from "@playwright/test";

const finalStats = ["2+", "10+", "5+", "1000+", "24/7"];
const statValues = (page: Page) => page.locator("#about .stat-card strong").allTextContents();

async function configuredEmailLink(page: Page) {
  const link = page.locator('#contact .contact-link[href^="mailto:"]');
  if (await link.count() === 0) {
    await expect(page.getByRole("button", { name: "Copy email", exact: true })).toHaveCount(0);
    test.skip(true, "Copy email is only available when PUBLIC_CONTACT_EMAIL is configured.");
  }
  return link;
}

test("reduced motion shows final statistics before entry and after revisiting", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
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

test("tool evidence opens with the keyboard and links to an actual project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const disclosure = page.locator('.toolkit-tool details[data-tool="Python"]');
  await disclosure.locator("summary").focus();
  await page.keyboard.press("Space");
  await expect(disclosure).toHaveAttribute("open", "");
  const project = disclosure.getByRole("link", { name: "Link-Shrink", exact: true });
  await expect(project).toBeVisible();
  await expect(project).toHaveAttribute("href", "#project-link-shrink");
  await project.click();
  await expect(page).toHaveURL(/#project-link-shrink$/);
  await expect(page.locator("#project-link-shrink")).toBeInViewport();
  await expect(page.locator('.toolkit-tool details[data-tool="Java"]')).toHaveCount(0);
});

test("tool evidence and final statistics work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/");
  expect(await statValues(page)).toEqual(finalStats);
  const disclosure = page.locator('.toolkit-tool details[data-tool="Python"]');
  await disclosure.locator("summary").click();
  await expect(disclosure.getByRole("link", { name: "Link-Shrink", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy email", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await context.close();
});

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
  const copy = page.getByRole("button", { name: "Copy email", exact: true });
  await copy.click();
  await expect(page.locator("html")).toHaveAttribute("data-copied-email", email);
  await expect(page.locator("#contact [role=status]")).toHaveText("Email copied. Ready to paste into your message.");
  await expect(emailLink).toHaveAttribute("href", `mailto:${email}`);
  await expect(page.locator("#contact [role=status]")).not.toContainText(/sent/i);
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
  await page.getByRole("button", { name: "Copy email", exact: true }).click();
  await expect(page.locator("#contact [role=status]")).toHaveText("Copy is unavailable here. Select the email address above, or open your email app.");
  await expect(emailLink).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy email", exact: true })).toBeEnabled();
});
