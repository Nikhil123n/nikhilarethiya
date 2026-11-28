import { expect, test } from "@playwright/test";

const projectIds = [
  "link-shrink",
  "dail-living-case-graph",
  "medical-document-ai-rag",
  "airbnb-recommendation-system",
  "neural-data-processing-platform",
];

const laptops = [
  { width: 1366, height: 657 },
  { width: 1440, height: 789 },
  { width: 1536, height: 750 },
  { width: 1512, height: 860 },
  { width: 1920, height: 1000 },
];

for (const viewport of laptops) {
  test(`Projects tab lands on its heading, with cards 2-5 side by side, at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
    await page.locator('.tab-nav a[href="#projects"]').click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThanOrEqual(2);
    // "03 / Selected work" sits just below the top bar, not under a band of empty paper.
    const gap = await page.evaluate(() =>
      document.querySelector(".project-heading__kicker")!.getBoundingClientRect().top - document.querySelector(".topbar")!.getBoundingClientRect().bottom,
    );
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThanOrEqual(30);
    // Link-Shrink spans the row; every later card shares a row with its neighbour.
    const boxes = await page.locator(".project-folio-wrap").evaluateAll((wraps) => wraps.map((wrap) => wrap.getBoundingClientRect().toJSON()));
    expect(boxes[1].top).toBe(boxes[2].top);
    expect(boxes[3].top).toBe(boxes[4].top);
    expect(boxes[2].left).toBeGreaterThan(boxes[1].right);
    expect(boxes[0].width).toBeGreaterThan(boxes[1].width * 1.8);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

for (const viewport of [...laptops, { width: 1366, height: 900 }, { width: 1280, height: 720 }]) {
  test(`every project title fits on one line at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
    const lines = await page.locator(".project-folio h3").evaluateAll((titles) =>
      titles.map((title) => Math.round(title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight))),
    );
    expect(lines).toEqual([1, 1, 1, 1, 1]);
  });
}

for (const motion of ["full", "reduce"]) {
  test(`sketches are still, labelled drawings with no controls (motion ${motion})`, async ({ page }) => {
    await page.goto(`/?motion=${motion}`, { waitUntil: "networkidle" });
    for (const id of projectIds) {
      const project = page.locator(`#project-${id}`);
      await expect(project.getByRole("img")).toHaveAccessibleName(/^System sketch:/);
      await expect(project.getByRole("button")).toHaveCount(0);
      await expect(project.locator("figcaption")).toHaveCount(0);
    }
  });
}

test("each card's proof point sits in its description, ruled and underlined in the card's colour", async ({ page }) => {
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  const marks = page.locator("#project-dail-living-case-graph .project-description-mark");
  await expect(marks).toHaveText(["litigation spreadsheets", "Neo4j knowledge graph", "3,732 relationships"]);
  for (const card of await page.locator(".project-folio").all()) {
    await expect(card.locator(".project-description-mark")).toHaveCount(3);
    const { accent, rule, underline } = await card.evaluate((folio) => {
      const probe = document.createElement("span");
      probe.style.color = "var(--folio-accent)";
      folio.append(probe);
      const accentColor = getComputedStyle(probe).color;
      probe.remove();
      return {
        accent: accentColor,
        rule: getComputedStyle(folio.querySelector(".project-folio__description")!).borderLeftColor,
        underline: getComputedStyle(folio.querySelector(".project-description-mark")!).backgroundImage,
      };
    });
    expect(rule).toBe(accent);
    // The underline is the same colour, mixed toward transparent; Chrome reports it as color(srgb r g b / a).
    const [r, g, b] = underline.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+) \/ 0\.75\)/)!.slice(1).map((channel) => Math.round(Number(channel) * 255));
    expect(`rgb(${r}, ${g}, ${b})`).toBe(accent);
  }
});

test("GitHub and Live demo use the deployed blue marker links; Live demo falls back to the repository", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  for (const card of await page.locator(".project-folio").all()) {
    const links = card.locator(".project-folio__actions a");
    if ((await links.count()) === 0) {
      await expect(card.locator(".project-folio__no-source")).toHaveText("Source not available");
      continue;
    }
    await expect(links).toHaveText([/GitHub/, /Live demo/]);
    expect(await links.nth(1).getAttribute("href")).toBe(await links.nth(0).getAttribute("href"));
  }
  const link = page.locator("#project-dail-living-case-graph .project-folio__actions a").first();
  await expect(link).toHaveAttribute("href", "https://github.com/Nikhil123n/dail-knowledge-graph");
  const style = await link.evaluate((anchor) => ({
    color: getComputedStyle(anchor).color,
    transform: getComputedStyle(anchor).textTransform,
    size: getComputedStyle(anchor).fontSize,
    arrow: anchor.querySelector("span")!.textContent,
  }));
  expect(style).toEqual({ color: "rgb(31, 111, 209)", transform: "uppercase", size: "20px", arrow: "→" });
});

test("technology chips use the deployed Patrick Hand tag frame on the card's paper", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  const chip = page.locator("#project-dail-living-case-graph .project-folio__technologies li").first();
  const style = await chip.evaluate((item) => ({
    size: getComputedStyle(item).fontSize,
    family: getComputedStyle(item).fontFamily,
    frame: getComputedStyle(item, "::before").backgroundImage,
    blend: getComputedStyle(item, "::before").mixBlendMode,
  }));
  expect(style.size).toBe("17px");
  expect(style.family).toMatch(/Patrick/i);
  expect(style.frame).toContain("sketch-tech-tag-frame.png");
  expect(style.blend).toBe("multiply");
});

test("Projects ends with a centred View all projects link and the two paper notes", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/?motion=reduce", { waitUntil: "networkidle" });
  const footer = page.locator(".project-notebook__footer");
  await expect(footer.getByRole("link", { name: /View all projects/ })).toHaveAttribute("href", /github\.com\/Nikhil123n/);
  await expect(footer.locator(".project-footer-note--yellow")).toHaveText(/Engineer by profession,\s*creator by passion\./);
  await expect(footer.getByRole("link", { name: "Let's build something awesome!" })).toHaveAttribute("href", "#contact");
  const centres = await page.evaluate(() => [".project-folios", ".project-more-link", ".project-footer-notes"].map((selector) => {
    const box = document.querySelector(selector)!.getBoundingClientRect();
    return Math.round((box.left + box.right) / 2);
  }));
  expect(Math.max(...centres) - Math.min(...centres)).toBeLessThanOrEqual(2);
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

test.describe("Mobile project interactions", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("opens a case note by tap without overflowing the folio", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const project = page.locator("#project-link-shrink");
    const note = project.locator("details.project-case-note");
    await note.locator("summary").tap();
    await expect(note.locator(".project-case-note__body")).toBeVisible();
    expect(await project.locator(".project-folio__technologies li").first().evaluate((item) => getComputedStyle(item).fontSize)).toBe("15px");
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
    }
  });
});
