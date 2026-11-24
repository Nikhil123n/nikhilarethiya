import { expect, test, type Page } from "@playwright/test";

const LAB = "/lab/experience";

async function openLab(page: Page, query = "") {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));
  await page.goto(`${LAB}${query}`, { waitUntil: "networkidle" });
  return { errors };
}

test("loads the review page without console errors and keeps it out of search", async ({ page }) => {
  const { errors } = await openLab(page, "?motion=full");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("link", { name: /Back to the home page/ })).toHaveAttribute("href", "/");
  expect(errors).toEqual([]);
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
