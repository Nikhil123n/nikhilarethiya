# Goal: Workbench pass 2 (2026-11-22)

Branch: `codex/living-workbench` → tracks `origin/codex/living-workbench/2026-11-22`.
`main` is not touched. Nothing is pushed by the agent.

## Objective

Make the notebook feel lit, handled and alive without changing its identity:
close the "lively" gaps, add the realism layer, fix the performance and
accessibility risks from the 2026-11-22 audit, and stage Experience changes on a
separate lab page for review.

Done means every box below is checked with evidence (screenshot path, test name or
measured number), the Playwright suite passes against a production build, and the
changelog records each change.

## Constraints (from the owner)

- Preserve the theme exactly: paper, ink, red/blue/green annotation, Patrick Hand /
  Permanent Marker type, pins, tabs, spiral, road.
- Home Experience section stays unchanged. Experience polish and the three bigger
  concepts live on `/lab/experience` until the owner picks.
- About stats stay as they are; a GitHub-backed replacement is proposed, not shipped.
- Phone number stays. Medical Document AI has no repo. Job focus: data, backend,
  AI infrastructure, SWE.
- Every icon is pencil-tinted.
- No new runtime dependency unless a prototype proves the need (3D avatar is evaluated,
  not assumed).

## Slices and acceptance

### 0. Fixes
- [x] Road artwork served as optimized WebP (256 KB, was 1.7 MB PNG; 15 MB of drafts moved to `design-source/`)
- [x] Dead CSS removed: 299 rules / 80 classes with no source reference (CSS 6,703 → 4,510 lines), `--cursor-x/y`, unused `PaperNote` and `assets.cards`
- [x] Contact "LET'S" apostrophe renders correctly
- [x] Copy-email text ≥ 4.5:1 contrast (was 4.01:1)
- [x] Hero image preload warning gone at 390px (production: zero console warnings at 1440/390/320)
- [x] `.playwright-mcp/` ignored; unused road drafts moved out of `public/`
- [x] Medical Document AI shows "Source not available"; Neural pipeline links `Nikhil123n/SND_Lab`

### 1. Content accuracy
- [x] Hero role line says what is built (data, backend, AI infrastructure)
- [x] Contact availability names the four role areas
- [x] Meta description default describes the person (a local/deployed `PUBLIC_SITE_DESCRIPTION` still overrides it); hero social preview image (1200×630 JPEG, alt text) with `metadataBase`
- [x] Toolkit "Linkedin" → "LinkedIn"; date dashes consistent
- [x] Stats replacement proposal written (not shipped)

### 2. Light and material
- [x] Shadow tokens: shared `--shadow`/`--shadow-sm` re-cut as contact + ambient layers falling bottom-right (they fell straight down)
- [x] Two full-screen texture layers merged into one, and the grain now scrolls with the page instead of sitting fixed
- [x] Deckled edges (seeded mask) on both hero notes and the contact letter; tape redrawn with torn ends, fibres and sheen
- [x] Spiral rings redrawn as wire with highlight, cast shadow and punched holes

### 3. Chapter signature
- [x] Every chapter title gets a pencil underline, drawn as the chapter scrolls in (CSS scroll timeline; static where unsupported or reduced)
- [x] Chapter turn: each chapter's closing divider draws across as the reader reaches it (page-curl dropped: full-bleed sections have no page corner to curl)
- [x] Rainbow progress bar becomes a red-pencil line

### 4. Companion and motion preference
- [x] Avatar changes scene by tearing the finished sheet off the pin (≈380 ms, interpolation sampled) instead of a hard swap
- [x] One site-wide motion preference (top bar, remembered, `?motion=` still wins) replaces the Experience-only toggle; also silences CSS motion
- [x] Interactive hero avatar: 2.5D chosen over three.js/Spline/Rive/Live2D (style fit, 0 KB new JS). Eyes follow the pointer, glance with scroll, wander when idle and blink; built from the original art (7.6 KB of iris patches); rest state matches the drawing

### 5. Experience lab (`/lab/experience`)
- [x] Polished variant: pencil underdrawing fills the road panel, dated margin notes per stop, cards arrive complete, paper materials (`variant="polished"`, lab only)
- [x] Three story-director concepts (A The Route, Walked; B One System, Redrawn — recommended; C The Honest Calendar) as six-frame storyboards plus `docs/experience-concepts.md`; bigger change paused for the owner's pick
- [x] Home page Experience unchanged: renders without `data-variant`, wheel-scroll CLS regression and Living Systems Road tests pass

### 6. Toolkit
- [x] All toolkit icons pencil-tinted; colour returns on hover, focus and open (top-bar LinkedIn too)
- [x] Django logo fits its symbol; "+" replaced by a circled project count (announced as "used in N projects")

### 7. Mobile nav
- [x] All seven chapters fit at 320–390px (seven-column grid, icon over label, no label clipping measured at 320px)
- [x] No native scrollbar under the tab bar; the scroll-into-view effect it needed was deleted

### 8. Integration
- [x] Typecheck, production build (5 static routes) and full Playwright suite (83/83 on Chromium) pass
- [x] Screens at 1440×1000, 1366×768, 390×844, 320px; reduced motion on/off; production console clean; landing CLS 0, local LCP 192–368 ms; 320px overflow fixed
- [x] `CHANGELOG.md` updated

## Proposal: About stats (not shipped)

Owner asked to keep the current stats and receive a verified replacement. Sources were
checked read-only on 2026-11-22.

| Card | Value | Source | Fallback |
|---|---|---|---|
| Districts served | 708 | `src/data/experience.ts` (NIC impact) | 22 official languages |
| Records validated | 100K+ | `src/data/experience.ts` (UN impact) | 4 engineering roles |
| Graph relationships | 3,732 | `src/data/projects.ts` (DAIL evidence) | 5 zero-fail releases |
| Fewer complaints | 63% | `src/data/experience.ts` (NIC key impacts) | 6 repos with CI pipelines (GitHub workflows API) |
| Public commits | 450+ | GitHub GraphQL `contributionsCollection`, yearly sum 2020–2026 = 455 | 33 public repos (non-fork) |

Implementation notes: the counter renders `Math.round(latest) + suffix`, so 3,732 needs
`toLocaleString()`; cards are keyed by `value`, so values must stay unique. The 450+
figure only grows; a "last 12 months" count would go stale.

Content flags found during the check, for the owner:
- `SND_Lab` (now linked from Neural Data Processing Platform) uses sqlite3 and does not
  list Celery in `requirements.txt`, while the card tags say Celery and PostgreSQL. The
  repo README is empty.
- `Link-Shrink` and `csci_6221-1` are forks of team repositories. GitHub shows no commits
  authored by Nikhil123n in the upstream `csci_6221`; consider labelling both as team projects.
