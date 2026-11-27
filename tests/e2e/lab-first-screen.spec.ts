import { expect, test } from "@playwright/test";

// Review page /lab/first-screen: the home page plus proposals still under review.

test("phone toolkit keeps every tool and count in at most about 2.3 screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const toolkit = page.locator("#toolkit");
  await expect(toolkit.locator(".toolkit-tool")).toHaveCount(19);
  await expect(toolkit.locator(".toolkit-tool-cue")).not.toHaveCount(0);
  const height = await toolkit.evaluate((section) => section.getBoundingClientRect().height);
  expect(height / 664).toBeLessThanOrEqual(2.3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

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
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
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

for (const motion of ["full", "reduce"]) {
  test(`sketches are still drawings with no Run sketch control or step line (motion ${motion})`, async ({ page }) => {
    await page.goto(`/lab/first-screen?motion=${motion}`, { waitUntil: "networkidle" });
    await expect(page.locator(".project-diagram > svg")).toHaveCount(5);
    for (const part of [".project-sketch__controls", ".project-sketch__steps", ".project-diagram figcaption"]) {
      for (const element of await page.locator(part).all()) await expect(element).toBeHidden();
    }
    await expect(page.getByRole("button", { name: /Run sketch|Show steps/ })).toHaveCount(0);
  });
}

test("each card's proof point sits in its description, ruled and underlined in the card's colour", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const marks = page.locator("#project-dail-living-case-graph .project-description-mark");
  await expect(marks).toHaveText(["litigation spreadsheets", "Neo4j knowledge graph", "3,732 relationships"]);
  await expect(page.locator(".project-folio__evidence").first()).toBeHidden();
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

test("source links read GITHUB in the deployed blue marker capitals", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const link = page.locator("#project-dail-living-case-graph .project-folio__actions a").first();
  await expect(link).toHaveText(/GitHub/);
  await expect(link).toHaveAttribute("href", "https://github.com/Nikhil123n/dail-knowledge-graph");
  const style = await link.evaluate((anchor) => ({
    color: getComputedStyle(anchor).color,
    transform: getComputedStyle(anchor).textTransform,
    size: getComputedStyle(anchor).fontSize,
    arrow: getComputedStyle(anchor.querySelector("span")!, "::before").content,
  }));
  expect(style).toEqual({ color: "rgb(31, 111, 209)", transform: "uppercase", size: "20px", arrow: '"→"' });
  await expect(page.locator("#project-medical-document-ai-rag .project-folio__no-source")).toHaveText("Source not available");
});

test("technology chips use the deployed Patrick Hand tag frame", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 657 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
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
  // The frame's own cream paper multiplies away, so the chip shows the card's paper.
  expect(style.blend).toBe("multiply");
});

test("technologies are separate chips, with no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const chips = page.locator("#project-dail-living-case-graph .project-folio__technologies li");
  await expect(chips).toHaveCount(6);
  const slashes = await chips.evaluateAll((items) => items.map((item) => getComputedStyle(item, "::after").content));
  for (const slash of slashes) expect(slash).toBe("none");
  expect(await chips.first().evaluate((item) => getComputedStyle(item).fontSize)).toBe("15px");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test("every project with a repository has a Live demo link, falling back to the repository", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  for (const card of await page.locator(".project-folio").all()) {
    const links = card.locator(".project-folio__actions a");
    if ((await links.count()) === 0) {
      await expect(card.locator(".project-folio__no-source")).toHaveText("Source not available");
      continue;
    }
    await expect(links).toHaveText([/GitHub/, /Live demo/]);
    expect(await links.nth(1).getAttribute("href")).toBe(await links.nth(0).getAttribute("href"));
  }
});

test("National Informatics Centre uses the shared Experience card with the yellow checklist note", async ({ page }) => {
  await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
  const nic = page.locator('.experience-story-card[data-experience-id="nic"]');
  const sndl = page.locator('.experience-story-card[data-experience-id="sndl"]');
  await expect(nic).not.toHaveClass(/experience-story-card--nic/);
  await expect(nic.locator("h3")).toHaveText("Software Developer");
  await expect(nic.locator(".experience-story-metric strong")).toHaveText("708");
  await expect(nic.locator(".experience-takeaway")).toBeVisible();
  // Same type as the other chapters.
  const type = (card: typeof nic) => card.evaluate((article) =>
    [".experience-stop-eyebrow", "h3", ".experience-company", ".experience-impact", ".experience-tag"].map((selector) => {
      const style = getComputedStyle(article.querySelector(selector)!);
      return `${style.fontFamily} ${style.fontSize} ${style.fontWeight}`;
    }),
  );
  expect(await type(nic)).toEqual(await type(sndl));
  // The hero's note, reused.
  const note = nic.locator(".experience-key-impact .certifications-card.plan-note");
  await expect(note.locator(".plan-note__item")).toHaveCount(5);
  await expect(note.locator(".certification-check")).toHaveCount(5);
  expect(await note.evaluate((sheet) => getComputedStyle(sheet).getPropertyValue("--sheet").trim())).toBe("#f3dfa0");
});

for (const viewport of [...laptops, { width: 1366, height: 900 }, { width: 1280, height: 720 }]) {
  test(`every project title fits on one line at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/lab/first-screen?motion=reduce", { waitUntil: "networkidle" });
    const lines = await page.locator(".project-folio h3").evaluateAll((titles) =>
      titles.map((title) => Math.round(title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight))),
    );
    expect(lines).toEqual([1, 1, 1, 1, 1]);
  });
}

test("the review page stays out of search", async ({ page }) => {
  await page.goto("/lab/first-screen");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
