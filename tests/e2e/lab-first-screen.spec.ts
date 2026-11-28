import { expect, test } from "@playwright/test";

// Review page /lab/first-screen: the home page plus any proposal under review (none at the moment).

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
