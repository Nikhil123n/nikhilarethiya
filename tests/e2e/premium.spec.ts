import { expect, test, type Locator } from "@playwright/test";

const readableSections = ["home", "about", "toolkit", "projects", "education", "contact"];
const projectNames = [/Link-Shrink/i, /DAIL/i, /Medical/i, /Airbnb/i, /Neural Data/i];

async function expectReadable(text: Locator, label: string) {
  await expect.soft(text, `${label} has a rendered layout`).toBeVisible();
  const opacity = await text.evaluate((element) => {
    let result = 1;
    for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
      result *= Number(getComputedStyle(ancestor).opacity);
    }
    return result;
  });
  expect.soft(opacity, `${label} must not depend on animation to appear`).toBeGreaterThanOrEqual(0.95);
}

test.describe("Progressive enhancement", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps every section readable when JavaScript is unavailable", async ({ page }) => {
    await page.goto("/");

    for (const id of readableSections) {
      const text = page.locator(`#${id}`).locator("h1, h2, h3, p, strong").first();
      await expect(text).toBeAttached();
      await expectReadable(text, `${id} content`);
    }
  });

  test("makes all five project stories available without client-side pagination", async ({ page }) => {
    await page.goto("/");

    for (const name of projectNames) {
      const heading = page.locator("#projects").getByRole("heading", { name });
      await expect.soft(heading, `${name} is in the document`).toHaveCount(1);
      if (await heading.count() === 1) await expectReadable(heading, `${name} story`);
    }
  });

  test("shows the final statistics without waiting for JavaScript", async ({ page }) => {
    await page.goto("/");
    const values = page.locator("#about .stat-card strong");
    await expect(values).toHaveText(["2+", "10+", "5+", "1000+", "24/7"]);
    for (const value of await values.all()) await expectReadable(value, "A portfolio statistic");
  });
});

test("labels project destinations honestly", async ({ page }) => {
  await page.goto("/?motion=reduce");
  const projects = page.locator("#projects").getByRole("article");
  await expect(projects).toHaveCount(5);

  for (const project of await projects.all()) {
    const links = project.getByRole("link");
    // A project without a public repository says so instead of linking elsewhere.
    if ((await links.count()) === 0) {
      await expect(project.locator(".project-folio__no-source")).toHaveText(/source not available/i);
      continue;
    }
    for (const link of await links.all()) {
      const destination = new URL((await link.getAttribute("href"))!);
      if (destination.hostname !== "github.com") continue;
      const path = destination.pathname.split("/").filter(Boolean);
      // Owner's choice (backlog in docs/interaction-upgrade-plan.md): until a project has a demo,
      // Live demo points to that project's own repository. Any other mislabel still fails.
      const repositoryHref = await project.locator(".project-folio__actions a").first().getAttribute("href");
      if (/^live demo/i.test((await link.textContent())!.trim()) && destination.href === repositoryHref) continue;
      await expect(link).toHaveAccessibleName(path.length === 1 ? /profile/i : /source|repository|github/i);
    }
  }

  const demoLinks = page.locator("#projects").getByRole("link", { name: /live demo/i });

  for (const link of await demoLinks.all()) {
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^https?:\/\//);
    // Owner's choice until real demos exist (backlog): a Live demo may open only its own
    // project's repository, never another destination on GitHub.
    const repositoryHref = await link.locator("xpath=ancestor::article[1]").locator(".project-folio__actions a").first().getAttribute("href");
    if (new URL(href!).hostname === "github.com") expect(href, "A Live Demo on GitHub must be the project's own repository").toBe(repositoryHref);
  }
});

test("makes toolkit names readable without hover or keyboard stops", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toolkit = page.locator("#toolkit");
  const names = [
    "Python", "JavaScript", "TypeScript", "Java", "C++",
    "React", "Vue", "Node.js", "Django", "FastAPI",
    "PostgreSQL", "MongoDB", "GCP", "Firebase",
    "Docker", "Kubernetes", "Jenkins", "Git", "GitHub",
  ];

  for (const name of names) {
    const label = toolkit.getByText(name, { exact: true });
    await expect(label).toHaveCount(1);
    await expectReadable(label, `${name} toolkit label`);
  }
  await expect(toolkit.locator('[tabindex="0"]')).toHaveCount(0);
});

test("reserves space for the companion instead of covering the content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const avatar = page.locator(".reactive-avatar");
  await expect(avatar).toBeVisible();
  const bounds = await avatar.evaluate((element) => {
    const main = document.querySelector("main")!;
    return { avatarRight: element.getBoundingClientRect().right, contentLeft: main.getBoundingClientRect().left };
  });
  expect(bounds.avatarRight).toBeLessThanOrEqual(bounds.contentLeft);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(avatar).toBeHidden();
});

test("gives the project section a navigable heading", async ({ page }) => {
  await page.goto("/?motion=reduce");
  await expect(page.locator("#projects").getByRole("heading", { level: 2 })).toHaveCount(1);
});

test("explains each project diagram to assistive technology", async ({ page }) => {
  await page.goto("/?motion=reduce");
  const diagramStories = [
    { id: "link-shrink", terms: [/request/i, /Flask API/i, /Postgres/i] },
    { id: "dail-living-case-graph", terms: [/source rows/i, /organizations/i, /cases/i, /entities/i] },
    { id: "medical-document-ai-rag", terms: [/documents/i, /retriev/i, /context/i, /answer/i] },
    { id: "airbnb-recommendation-system", terms: [/(?:NYC|New York City) listings/i, /filter/i, /compar/i] },
    { id: "neural-data-processing-platform", terms: [/neural data/i, /job wizard/i, /worker/i] },
  ];

  for (const { id, terms } of diagramStories) {
    const diagram = page.locator(`#project-${id}`).getByRole("img");
    await expect(diagram).toHaveCount(1);
    const description = await diagram.getAttribute("aria-label");
    for (const term of terms) {
      expect.soft(description, `${id} explains ${term}`).toMatch(term);
    }
  }
});

test("lets keyboard users skip directly to the portfolio content", async ({ page }) => {
  await page.goto("/?motion=reduce");
  await page.keyboard.press("Tab");
  const firstControl = page.locator(":focus");
  await expect(firstControl).toHaveAttribute("href", "#content");
  await expect(firstControl).toBeVisible();
  await page.keyboard.press("Enter");

  await expect.poll(() => page.locator("main").evaluate((main) => main.contains(document.activeElement))).toBe(true);
});

test("moves keyboard focus into the selected section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?motion=reduce");
  const contactTab = page.locator("nav").getByRole("link", { name: "Contact", exact: true });
  await contactTab.focus();
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/#contact$/);
  await expect.poll(() => page.locator("#contact").evaluate((section) => section.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Tab");
  await expect.poll(() => page.locator("#contact").evaluate((section) => section.contains(document.activeElement))).toBe(true);
});

test("responds to a live system motion preference without losing the story", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const experience = page.locator("#experience");
  await expect(experience).toHaveAttribute("data-layout", "pinned");
  await expect(page.locator("html")).toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  const headings = experience.getByRole("article").getByRole("heading", { level: 3 });
  const chapterHeadings = await headings.allTextContents();
  expect(chapterHeadings).toHaveLength(4);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(experience).toHaveAttribute("data-reduced-motion", "true");
  await expect(experience).toHaveAttribute("data-layout", "natural");
  await expect(experience.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  await expect(headings).toHaveText(chapterHeadings);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(experience).toHaveAttribute("data-reduced-motion", "false");
  await expect(experience).toHaveAttribute("data-layout", "pinned");
  await expect(experience.locator(".pin-spacer")).toHaveCount(1);
  await expect(page.locator("html")).toHaveClass(/(?:^|\s)lenis(?:\s|$)/);
  await expect(headings).toHaveText(chapterHeadings);
});

test("offers a usable contact action for the configured destination", async ({ page }) => {
  await page.goto("/?motion=reduce");
  const contact = page.locator("#contact");
  await expect.soft(contact.locator('button[type="submit"]:disabled')).toHaveCount(0);
  await expect.soft(contact.locator('[title*="PUBLIC_"]')).toHaveCount(0);

  // Posting forms only; the note card form sends with JavaScript and has its own tests.
  const forms = contact.locator("form:not(.note-flip__back)");
  for (const form of await forms.all()) {
    await expect.soft(form).toHaveAttribute("action", /^https?:\/\//);
  }
  if (await forms.count() === 0) {
    const action = contact.locator("a.correspondence-action");
    await expect(action).toBeVisible();
    await expect(action).toHaveAttribute("href", /^(?:mailto:[^@\s]+@[^\s]+|https:\/\/github\.com\/[^/]+\/?$)/);
  }
});
