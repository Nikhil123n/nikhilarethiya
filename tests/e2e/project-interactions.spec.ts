import { expect, test } from "@playwright/test";

const projectIds = [
  "link-shrink",
  "dail-living-case-graph",
  "medical-document-ai-rag",
  "airbnb-recommendation-system",
  "neural-data-processing-platform",
];

test("runs, stops and replays a project sketch without changing another project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const project = page.locator("#project-link-shrink");
  const other = page.locator("#project-dail-living-case-graph");
  await project.getByRole("button", { name: /Run sketch/ }).click({ timeout: 5_000 });
  await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
  await expect(other.getByRole("button", { name: /Run sketch/ })).toBeVisible();
  await project.getByRole("button", { name: /Stop sketch/ }).click();
  await expect(project.getByRole("button", { name: /Replay sketch/ })).toBeVisible();
  await project.getByRole("button", { name: /Replay sketch/ }).click();
  await expect(project.getByRole("button", { name: /Replay sketch/ })).toBeVisible({ timeout: 6_000 });
  await expect(project.locator(".project-sketch__steps")).toBeVisible();
  await expect(project.getByRole("img")).toHaveAccessibleName(/request.*Flask.*Postgres/i);
  await expect(project.getByRole("link", { name: /View source/ })).toBeVisible();
  await expect(project.locator("[aria-live]")).toHaveCount(0);
});

test("visibly draws routes, focus and a travelling token for every project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const id of projectIds) {
    const project = page.locator(`#project-${id}`);
    await project.getByRole("button", { name: /Run sketch/ }).click();
    await expect.poll(() => project.evaluate((element) => {
      const token = element.querySelector(".project-sketch__token");
      const focus = element.querySelector('[data-sketch-focus="0"]');
      const route = element.querySelector('[data-sketch-route="0"]');
      if (!token || !focus || !route) return false;
      const routeStyle = getComputedStyle(route);
      return Number(getComputedStyle(token).opacity) > 0.2
        && Number(getComputedStyle(focus).opacity) > 0.1
        && Number(routeStyle.opacity) > 0.1
        && parseFloat(routeStyle.strokeDashoffset) < 0.9;
    }), { timeout: 2_000, intervals: [50, 50, 100] }).toBe(true);
    await project.getByRole("button", { name: /Stop sketch/ }).click();
    await expect(project.locator(".project-sketch__token")).toHaveCSS("opacity", "0");
  }
});

test("opens and closes inline case notes with keyboard controls", async ({ page }) => {
  await page.goto("/");
  for (const id of projectIds) {
    const project = page.locator(`#project-${id}`);
    const note = project.locator("details.project-case-note");
    const summary = note.locator("summary");
    await expect(note).not.toHaveAttribute("open", "");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(note).toHaveAttribute("open", "");
    await expect(note.locator(".project-case-note__body")).toBeVisible();
    await page.keyboard.press("Space");
    await expect(note).not.toHaveAttribute("open", "");
    await expect(summary).toBeFocused();
  }
});

test("completes the remaining four distinct diagram sequences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  for (const id of projectIds.slice(1)) {
    const project = page.locator(`#project-${id}`);
    await project.getByRole("button", { name: /Run sketch/ }).click();
    await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
    await expect(project.getByRole("button", { name: /Replay sketch/ })).toBeVisible({ timeout: 6_000 });
    await expect(project.locator(".project-sketch__token")).toHaveCSS("opacity", "0");
    await expect(project.getByRole("img")).toBeVisible();
  }
});

test("keeps every sketch useful with reduced motion and a live preference change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const id of projectIds) {
    const project = page.locator(`#project-${id}`);
    await project.getByRole("button", { name: /Show steps/ }).click();
    await expect(project.getByRole("button", { name: /Hide steps/ })).toBeVisible();
    await expect(project.locator(".project-sketch__steps")).toBeVisible();
    expect(await project.locator(".project-sketch__steps li").count()).toBeGreaterThanOrEqual(3);
    await expect(project.getByRole("img")).toBeVisible();
    await expect(project.locator(".project-sketch__token")).toHaveCSS("opacity", "0");
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const project = page.locator("#project-link-shrink");
  await project.getByRole("button", { name: /Run sketch/ }).click();
  await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(project.getByRole("button", { name: /Hide steps/ })).toBeVisible();
  await expect(project.locator(".project-sketch__steps")).toBeVisible();
  await expect(project.locator(".project-sketch__token")).toHaveCSS("opacity", "0");
});

test("settles a sketch when its section leaves the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const project = page.locator("#project-link-shrink");
  await project.getByRole("button", { name: /Run sketch/ }).click();
  await expect(project.getByRole("button", { name: /Stop sketch/ })).toBeVisible();
  await page.locator("#home").scrollIntoViewIfNeeded();
  await expect(project.getByRole("button", { name: /Replay sketch/ })).toBeAttached();
  await expect(project.locator(".project-sketch__token")).toHaveCSS("opacity", "0");
});

test.describe("Mobile project interactions", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("uses explicit tap controls without overflowing the folio", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const project = page.locator("#project-link-shrink");
    await project.getByRole("button", { name: /Show steps/ }).tap();
    await expect(project.getByRole("button", { name: /Hide steps/ })).toBeVisible();
    const note = project.locator("details.project-case-note");
    await note.locator("summary").tap();
    await expect(note.locator(".project-case-note__body")).toBeVisible();
    const width = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(width.page).toBeLessThanOrEqual(width.viewport);
  });
});

test.describe("Project notes without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("preserves static diagrams, source links and native case-note disclosure", async ({ page }) => {
    await page.goto("/");
    for (const id of projectIds) {
      const project = page.locator(`#project-${id}`);
      await expect(project.getByRole("img")).toBeVisible();
      const sourceLinks = await project.getByRole("link").count();
      const noSource = await project.locator(".project-folio__no-source").count();
      expect(sourceLinks + noSource, "each project links its source or says none is available").toBeGreaterThan(0);
      const note = project.locator("details.project-case-note");
      await note.locator("summary").click();
      await expect(note.locator(".project-case-note__body")).toBeVisible();
      await expect(project.getByRole("button", { name: /Run sketch/ })).toHaveCount(0);
    }
  });
});
