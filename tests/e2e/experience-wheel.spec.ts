import { expect, test } from "@playwright/test";

type Shift = { time: number; value: number; recentInput: boolean; sources: string[] };
type Frame = { phase: string; y: number; top: number; expected: number; error: number };
type WheelReview = {
  wheels: { trusted: boolean; deltaY: number }[];
  shifts: Shift[];
  frames: Frame[];
};
type ReviewWindow = Window & { wheelPhase?: string; finishWheelReview?: () => WheelReview };
type LayoutShiftEntry = PerformanceEntry & {
  value: number;
  hadRecentInput: boolean;
  sources: { node?: Node }[];
};

// A real-input geometry/CLS regression, not a frame-rate benchmark. Recording is
// disabled so screenshots/traces cannot affect the measured wheel-only interval.
test.use({ viewport: { width: 1440, height: 1000 }, trace: "off", video: "off" });

test("keeps Experience continuous and below 0.1 session CLS during wheel entry and reversal", async ({ page, browserName }, testInfo) => {
  test.skip(browserName !== "chromium", "The Layout Instability API is required for this measurement.");
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?motion=full", { waitUntil: "networkidle" });
  const experience = page.locator("#experience");
  await expect(experience).toHaveAttribute("data-hydrated", "true");
  await expect(experience).toHaveAttribute("data-layout", "pinned");
  await expect(experience.locator(".pin-spacer")).toHaveCount(1);

  // Warm the actual scene images before measuring pin lifecycle behavior.
  await experience.evaluate((section) => section.scrollIntoView({ block: "start", behavior: "instant" }));
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => experience.locator("img").evaluateAll((images) =>
    images.every((image) => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0),
  )).toBe(true);
  await experience.locator("img").evaluateAll((images) => Promise.all(images.map((image) => (image as HTMLImageElement).decode())));

  const bounds = await experience.evaluate((section) => {
    const start = section.getBoundingClientRect().top + scrollY;
    const spacer = section.querySelector(".pin-spacer")!;
    return { start, end: start + spacer.getBoundingClientRect().height - innerHeight };
  });
  await page.evaluate((y) => {
    window.scrollTo({ top: y, behavior: "instant" });
    (document.activeElement as HTMLElement | null)?.blur();
  }, bounds.start - 600);
  await page.mouse.move(1200, 700);
  await page.waitForTimeout(1800);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(bounds.start - 600, 0);

  await page.evaluate(({ start, end }) => {
    if (!PerformanceObserver.supportedEntryTypes.includes("layout-shift")) throw new Error("Layout Instability API unavailable");
    const stage = document.querySelector<HTMLElement>(".experience-journey-stage")!;
    const data: WheelReview = { wheels: [], shifts: [], frames: [] };
    const began = performance.now();
    let frameId = 0;
    const wheel = (event: WheelEvent) => data.wheels.push({ trusted: event.isTrusted, deltaY: event.deltaY });
    const collect = (entries: PerformanceEntry[]) => {
      for (const entry of entries as LayoutShiftEntry[]) {
        if (entry.startTime < began) continue;
        data.shifts.push({
          time: entry.startTime, value: entry.value, recentInput: entry.hadRecentInput,
          sources: entry.sources.map(({ node }) => node instanceof Element ? node.getAttribute("class") ?? node.tagName : node?.nodeName ?? "unknown"),
        });
      }
    };
    const observer = new PerformanceObserver((list) => collect(list.getEntries()));
    observer.observe({ type: "layout-shift", buffered: true });
    window.addEventListener("wheel", wheel, { passive: true });
    const sample = () => {
      const y = scrollY;
      const top = stage.getBoundingClientRect().top;
      const expected = Math.max(0, start - y) + Math.min(0, end - y);
      data.frames.push({ phase: (window as ReviewWindow).wheelPhase ?? "before input", y, top, expected, error: Math.abs(top - expected) });
      frameId = requestAnimationFrame(sample);
    };
    sample();
    (window as ReviewWindow).finishWheelReview = () => {
      cancelAnimationFrame(frameId);
      collect(observer.takeRecords());
      observer.disconnect();
      window.removeEventListener("wheel", wheel);
      return data;
    };
  }, bounds);

  const bursts = [
    { label: "slow forward", delta: 120, count: 45, spacing: 100 },
    { label: "slow reverse", delta: -120, count: 45, spacing: 100 },
    { label: "fast forward", delta: 900, count: 6, spacing: 65 },
    { label: "fast reverse", delta: -900, count: 6, spacing: 65 },
  ];
  const positions: { label: string; y: number }[] = [];
  for (const burst of bursts) {
    await page.evaluate((label) => { (window as ReviewWindow).wheelPhase = label; }, burst.label);
    for (let index = 0; index < burst.count; index += 1) {
      await page.mouse.wheel(0, burst.delta);
      await page.waitForTimeout(burst.spacing);
    }
    // mouse.wheel resolves before Lenis finishes; retain its final lifecycle shifts.
    await page.waitForTimeout(1450);
    positions.push({ label: burst.label, y: await page.evaluate(() => scrollY) });
  }
  const review = await page.evaluate(() => {
    const finish = (window as ReviewWindow).finishWheelReview;
    if (!finish) throw new Error("Wheel measurement did not start");
    return finish();
  });

  // CLS is the largest eligible session: gaps <1s, total duration <5s.
  // Wheel scrolling is continuous input and must not be discarded as a click.
  const sessions: { start: number; last: number; score: number }[] = [];
  for (const shift of review.shifts.filter((entry) => !entry.recentInput)) {
    const last = sessions.at(-1);
    if (last && shift.time - last.last < 1000 && shift.time - last.start < 5000) {
      sessions[sessions.length - 1] = { ...last, last: shift.time, score: last.score + shift.value };
    } else sessions.push({ start: shift.time, last: shift.time, score: shift.value });
  }
  const cls = Math.max(0, ...sessions.map((session) => session.score));
  const maxGeometryError = Math.max(...review.frames.map((frame) => frame.error));
  await testInfo.attach("trusted-wheel-measurements", {
    body: JSON.stringify({ bounds, positions, cls, maxGeometryError, sessions, ...review }, null, 2),
    contentType: "application/json",
  });

  expect(review.wheels).toHaveLength(102);
  expect(review.wheels.every((wheel) => wheel.trusted)).toBe(true);
  expect(review.frames.length).toBeGreaterThan(2);
  for (const burst of bursts) {
    const frames = review.frames.filter((frame) => frame.phase === burst.label);
    expect(frames.some((frame) => frame.y < bounds.start - 2), `${burst.label}: sampled before entry`).toBe(true);
    expect(frames.some((frame) => frame.y > bounds.start + 10 && frame.y < bounds.end - 10), `${burst.label}: sampled while pinned`).toBe(true);
    expect(frames.some((frame) => frame.y > bounds.end + 2), `${burst.label}: sampled after exit`).toBe(true);
  }
  for (const [index, position] of positions.entries()) {
    if (index % 2 === 0) expect(position.y, position.label).toBeGreaterThan(bounds.end + 200);
    else expect(Math.abs(position.y - (bounds.start - 600)), position.label).toBeLessThan(3);
  }
  expect.soft(maxGeometryError, "stage must follow natural scroll, hold at 0, then exit without an early snap").toBeLessThanOrEqual(2);
  expect.soft(cls, "wheel-only maximum session-window CLS, including pin lifecycle shifts").toBeLessThanOrEqual(0.1);
  await expect(experience.locator(".pin-spacer")).toHaveCount(1);
});

test("updates Experience wheel boundaries after native project expansion and collapse", async ({ page }, testInfo) => {
  test.setTimeout(45_000);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?motion=full", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const experience = page.locator("#experience");
  const project = page.locator("#project-link-shrink");
  const note = project.locator("details.project-case-note");
  await expect(experience).toHaveAttribute("data-layout", "pinned");
  await expect(note).not.toHaveAttribute("open", "");
  const sectionTop = () => experience.evaluate((section) => section.getBoundingClientRect().top + scrollY);
  const originalStart = await sectionTop();

  const verifyWheelEntry = async (label: string, start: number) => {
    // Preparation does not change the hash, resize the viewport or refresh GSAP.
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), start - 240);
    await page.mouse.move(1200, 700);
    await page.waitForTimeout(650);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(start - 240, 0);
    await page.evaluate(({ label, start }) => {
      const stage = document.querySelector<HTMLElement>(".experience-journey-stage")!;
      const data: WheelReview = { wheels: [], frames: [], shifts: [] };
      let frameId = 0;
      const wheel = (event: WheelEvent) => data.wheels.push({ trusted: event.isTrusted, deltaY: event.deltaY });
      const sample = () => {
        const y = scrollY;
        const top = stage.getBoundingClientRect().top;
        const expected = Math.max(0, start - y);
        data.frames.push({ phase: label, y, top, expected, error: Math.abs(top - expected) });
        frameId = requestAnimationFrame(sample);
      };
      window.addEventListener("wheel", wheel, { passive: true });
      sample();
      (window as ReviewWindow).finishWheelReview = () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener("wheel", wheel);
        return data;
      };
    }, { label, start });
    await page.mouse.wheel(0, 480);
    await page.waitForTimeout(1450);
    const review = await page.evaluate(() => {
      const finish = (window as ReviewWindow).finishWheelReview;
      if (!finish) throw new Error("Expansion wheel measurement did not start");
      return finish();
    });
    const settled = await experience.locator(".experience-journey-stage").evaluate((stage) => ({ y: scrollY, top: stage.getBoundingClientRect().top }));
    const maxGeometryError = Math.max(...review.frames.map((frame) => frame.error));
    await testInfo.attach(`native-expansion-${label}`, {
      body: JSON.stringify({ start, settled, maxGeometryError, ...review }, null, 2),
      contentType: "application/json",
    });
    expect(review.wheels).toEqual([{ trusted: true, deltaY: 480 }]);
    expect(review.frames.some((frame) => frame.y < start - 20)).toBe(true);
    expect(review.frames.some((frame) => frame.y > start + 100)).toBe(true);
    expect(settled.y).toBeGreaterThan(start + 100);
    expect(settled.y).toBeLessThan(start + 400);
    expect.soft(Math.abs(settled.top), `${label}: stage holds at the actual section boundary`).toBeLessThanOrEqual(2);
    expect.soft(maxGeometryError, `${label}: continuous entry uses the changed document position`).toBeLessThanOrEqual(2);
    await expect(experience.locator(".pin-spacer")).toHaveCount(1);
  };

  await note.locator("summary").click();
  await expect(note).toHaveAttribute("open", "");
  const expandedStart = await sectionTop();
  expect(expandedStart - originalStart, "case note must actually move the section below it").toBeGreaterThan(20);
  await verifyWheelEntry("case-open", expandedStart);

  // Test shrinking before opening a recap: unrelated growth cannot mask it.
  await note.locator("summary").click();
  await expect(note).not.toHaveAttribute("open", "");
  const collapsedStart = await sectionTop();
  expect(expandedStart - collapsedStart).toBeGreaterThan(20);
  expect(Math.abs(collapsedStart - originalStart)).toBeLessThan(2);
  await verifyWheelEntry("case-closed", collapsedStart);

  await project.getByRole("button", { name: /Run sketch/ }).click();
  await project.getByRole("button", { name: /Stop sketch/ }).click();
  await expect(project.locator(".project-sketch__steps")).toBeVisible();
  const recapStart = await sectionTop();
  expect(recapStart - collapsedStart, "Run recap must actually change upstream height").toBeGreaterThan(20);
  await verifyWheelEntry("run-recap", recapStart);
  expect(new URL(page.url()).hash).toBe("");
});
