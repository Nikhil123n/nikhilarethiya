# Professional Experience: slice 5 polish and three concepts

Review page: `/lab/experience` (not linked from the home page, `noindex, nofollow`).
Date: 2026-11-22. Process: `portfolio-experience-story-director`.

The owner asked for two things: polish within the current structure (slice 5), shown
on a separate page, and the three-concept process for a bigger change. The polish is
incremental work and is built. The bigger change is major work: three concepts are
storyboarded below and **nothing is built until one is chosen**.

## What the current story does (inspection)

Headless captures at 1440×1000 (`?motion=full`), at 0, 15, 35, 55, 75 and 97% of the
pinned scroll, plus the audit frames in `.playwright-mcp/audit-2026-11-22/`:

- **Empty road page.** The road reveal starts at 0%, so chapter 1 shows a blank page
  with one floating station. Even when complete, the road uses the middle ~430px of a
  ~650×870px page and leaves a band of blank paper above it.
- **Station 01 is off the road.** It sits in blank paper above the road's start.
- **Hard edge.** The artwork is cut where the road leaves the image at the lower right.
- **Half-blank cards.** Metric, impact, tags and takeaway fade in 0.025–0.06 of
  progress after the card, so mid-transition a card is a heading over empty paper.
- **Generic chrome.** A white rounded card, Space Grotesk pill tags, a tinted callout
  for the takeaway, UI dots on the progress row and a 24px-radius bordered road panel.
- **Content note.** UN (May–Aug 2025) and HIVE (May–Dec 2025) overlap, and the GWU
  MS began in Aug 2024 between NIC and SNDL. The single road reads as a sequence; the
  visible dates keep it truthful, which was the earlier, deliberate decision.

## Slice 5: the polished variant (built, lab only)

`<ExperienceJourneySection variant="polished" />`. The home page passes nothing and
renders the original markup (no `data-variant`, no new elements, same timeline).
All styles live in `src/app/lab/experience/experience-lab.css` under
`[data-variant="polished"]`.

Unchanged: chapter order, the single GSAP timeline and its chapter thresholds, pin
query `(min-width: 1200px) and (min-height: 860px)`, scroll distance, Lenis, the
natural-flow fallback, reduced motion and the no-JavaScript document.

1. **A full road page.** The track takes the artwork's own 5:8 shape and fills the
   page height. The whole route is visible from the start as a faint pencil
   underdrawing; the ink travels over it. Stations sit on the road's centreline at
   measured points. The opening stop is already inked at 0%, and the ink travels to the
   next stop just before its chapter opens, then holds while it is read. Upcoming
   stops show in pencil. Each stop has a margin note with its real chapter name and
   dates, placed in measured empty paper. The artwork's cut edges fade into the paper.
2. **No half-blank cards.** Card details are never hidden separately; they appear and
   leave with their card.
3. **Notebook materials.** Cards, the road page and the synthesis note use deckled
   paper with grain, tape strips and theme shadows. Tags are pencil-outlined hand
   lettering. The takeaway is a blue-pencil field note. The progress row is pencil
   ruling with a red-pencil mark for the active chapter. The active stop gets a
   red-pencil ring. NIC keeps its pushpin and sticky note on the same paper.
4. **Natural flow (e.g. 1366×768).** The road page is taller (up to 620px) so the road
   reads larger; stations and notes scale with it. Below 720px the notes and caption
   are hidden because the cards repeat the same facts.

**Decision needed.** The pencil underdrawing and faint upcoming stops reverse an
earlier decision recorded in `docs/implementation-notes.md` (“no ghost”, “future
stations remain hidden until the road reaches them”) and enforced on the home page
by `reveals one continuous road without a ghost, fork, or future stations`. They are
what keeps the page full at chapter 1. Promote them to the home page only if you
prefer them on review; the larger road, ink-ahead opening, margin notes, complete
cards and materials do not depend on them.

## Concept A — The Route, Walked

- **Thesis:** keep the road, but travel along it. A panoramic road crosses the whole
  stage and the camera walks from stop to stop.
- **Signature element:** one wide hand-drawn road (an SVG path, not the raster) with a
  signpost at each real stop.
- **Story beats:** 0% road enters from the left, heading in the reading slot ·
  20% NIC signpost, card “708 districts modernized” · 40% camera walks right to SNDL,
  “TB-scale neural data processing” · 60% UN, “100K+ records validated” · 80% HIVE,
  “Real-time research dashboard workflows” · 100% road leaves the page, synthesis card.
- **Desktop scroll:** same pin and distance. GSAP translates the landscape layer
  horizontally; the card stays in a fixed lower-left reading slot so text never moves
  sideways. A small route overview marks progress.
- **Mobile fallback:** vertical sequence of signpost cards joined by short road
  segments in natural flow.
- **Reduced motion:** a static overview of the whole road scaled to fit, followed by
  the four cards in order.
- **Principal risk:** horizontal travel driven by vertical scroll can feel like
  scroll-jacking and can cause vestibular discomfort; a 4-screen-wide layer also costs
  compositor memory.

## Concept B — One System, Redrawn (recommended)

- **Thesis:** the four roles read as one engineering idea that kept growing. Each
  chapter extends a single ink schematic.
- **Signature element:** one drafting sheet built from the four existing role
  diagrams (civic grid, neural pipeline, validation ledger, glucose wave). The current
  layer is ink; earlier layers recede to pencil.
- **Story beats:** 0% blank drafting sheet with a title block · 20% civic grid inked,
  “708 districts” · 40% grid to pencil, pipeline drawn from it, “TB-scale” · 60% ledger
  rows ticked and stamped, “100K+ records” · 80% glucose wave on a dashboard,
  “Real-time” · 100% the whole schematic in ink with the synthesis chain as caption.
- **Desktop scroll:** same pin, distance and thresholds. GSAP draws strokes
  (dash offset) and fades layers to pencil; the card column stays where it is now.
- **Mobile fallback:** each card keeps its own small diagram (already in the data),
  stacked in order; the combined schematic follows as one static figure.
- **Reduced motion:** the finished schematic, static, with numbered callouts 1–4 that
  match the cards' reading order.
- **Principal risk:** stroke-drawing many paths on a large sheet can be paint-heavy,
  so the path count must stay small. The diagram carries meaning and needs a text
  equivalent (figure caption). Arrows between roles must not overstate causality;
  use the owner's existing synthesis wording only.

## Concept C — The Honest Calendar

- **Thesis:** chronology is evidence. Show when, for how long and in parallel on a
  ruled notebook calendar for 2023–2025.
- **Signature element:** a red-pencil cursor sweeping the months; each role's bar
  inks as the cursor passes.
- **Story beats:** 0% ruled calendar, all four roles pencilled in · 20% cursor in
  2023–24, NIC inked (Jan 2023 – Jun 2024) · 40% GWU MS begins Aug 2024; SNDL
  Mar–May 2025 · 60% May 2025: UN and HIVE start together, the card notes the parallel
  role · 80% HIVE continues to Dec 2025 · 100% every bar inked, synthesis note.
- **Desktop scroll:** same pin and distance. Scroll maps per chapter, not per month,
  so the short SNDL role gets the same reading time as NIC.
- **Mobile fallback:** a vertical calendar (months down the page) with pencil bars
  beside the cards.
- **Reduced motion:** the fully inked calendar, static, with the cards below.
- **Principal risk:** it can read as a Gantt chart or dashboard (an anti-generic
  constraint) unless strongly hand-drawn; very short roles need a minimum bar width.

## Recommendation

**Concept B.** Every role already has a truthful, role-specific diagram in
`src/data/experience.ts` (`storyVisual`), and the owner's own synthesis line frames
the roles as a chain: public systems → reliable infrastructure → trusted data →
human-centered research tooling. B makes that real evidence the signature element,
so the right-hand page is full of information at every chapter instead of decoration,
and it no longer depends on the 256 KB road raster. A changes the motion more than the
meaning; C is the most exact about dates but risks the generic timeline look.

## Approval gate

Implementation of the bigger change is **paused** pending your explicit choice of
A, B or C (or none). No concept code, dependency or home-page change has been made.
The polished variant stays on `/lab/experience` until you decide what to promote.
