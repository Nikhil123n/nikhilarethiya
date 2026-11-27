import { expect, test } from "@playwright/test";

// Review page /lab/first-screen: the home page plus any proposal under review (none at the moment).

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

for (const motion of ["no-preference", "reduce"] as const) {
  test(`Write me a note turns the letter over to a form and back (motion ${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/lab/first-screen", { waitUntil: "networkidle" });
    const card = page.locator(".note-flip");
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
  await page.goto("/lab/first-screen");
  await expect(page.getByRole("link", { name: /Write me a note/ })).toHaveAttribute("href", /^mailto:/);
  await context.close();
});
