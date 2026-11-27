# Portfolio interaction upgrade: Living workbench

Research and implementation, 2026-11-22. The user selected **Living workbench** and
**inline project case notes**, then approved the implementation. The contracts below
record that direction; the implementation record describes the delivered behavior.
Publication remains local until the user changes that instruction.

## Brief and visual authority

Make the existing engineer's field notebook feel handled, responsive and alive.
Preserve warm paper, pencil/ink, restrained red/blue/green annotation, Patrick Hand/SC
typography, the illustrated portrait, chapter tabs, pushpins and continuous career
road. Use material depth, texture, purposeful animation and precise input feedback
to strengthen that identity. The previous visual work is recorded in
[premium-upgrade.md](premium-upgrade.md).

Working audience assumption: a recruiter should quickly understand the person and
reach projects/contact; a technical reader should be able to explore real engineering
decisions. Neither needs to complete an animation to read evidence or follow a link.
The notebook can be playful while its claims remain exact.

The user's brief overrides imported taste. A rule against generic cream backgrounds,
doodles or paper shadows does not justify removing an intentionally established
sketchbook. It asks us to make the specific materials convincing: real texture,
coherent lighting, deliberate linework and useful illustrations.

## Baseline observations before this pass

Source inspection found useful foundations and several opportunities:

- `SketchButton` gives nearly every action the same small lift, rotation and press.
  `TiltCard` supplies a uniform lift; `MotionReveal` repeats an 18px entrance.
- The five project diagrams communicate different systems, but most animation is
  shared dash movement. They can explain the actual project through input and response.
- Hero, toolkit, education and contact largely settle into static content after entry.
- About's five counters replay every 30 seconds, including with reduced spatial
  motion. Decide explicitly whether to retain that prior behavior; the proposal is
  stable values in reduced motion and at most one introductory count otherwise.
- Pointer-depth CSS variables exist, but no pointer updater currently drives them.
  Reintroducing bounded depth is a new choice, not automatically a bug fix.
- Experience already owns a substantial four-chapter scroll story. It pins only at
  least 1200px wide and 860px tall, uses one GSAP timeline and 3400–4600px of travel,
  and has a natural-flow fallback. Preserve that architecture during the first slice.
- The companion changes pose/art by section; a walking character would need an
  authored movement system, assets and a separate review.

These observations explain the proposed work; they are not a fresh performance score.

### Live browser observations

A separate browser owner inspected the running local site at 1440×1000 and 390×844:

- The hero button's 2px lift/1-degree rotation was visible; the illustration moves
  as one large layer. The current materials already establish the notebook identity.
- Link-Shrink's settled hover produced little additional explanatory response.
- Experience chapters advanced and reversed while pinned. The opening road panel
  felt sparse, and a conspicuous horizontal clipping edge interrupted the road reveal.
  Review that reveal's craft before proposing structural changes.
- Mobile projects were readable, document width did not overflow, and Experience
  had zero pin spacers. Reaching later fixed navigation tabs required horizontal
  scrolling; assess discoverability and keyboard/touch access in the next pass.
- No console errors or warnings appeared during this inspection.

Short recordings are in ignored `test-results/research-hero-hover.mp4` and
`test-results/research-experience-scroll.mp4`. This was a focused visual inspection,
not a full regression, physical-device, wheel-scroll or performance test.

## Three directions within the existing identity

| Direction | Signature and story | Desktop | Mobile / reduced motion | Main risk |
|---|---|---|---|---|
| **Living workbench — selected** | Paper responds around pins; tools answer input; project sketches show a system doing work. Meet maker → inspect process → operate projects → follow career → correspond. | Natural page flow, bounded gestures, existing Experience road. | Clear press/selection states and explicit controls; stable final illustrations when reduced. | Every surface wobbling. Reserve movement for useful controls and a few authored beats. |
| **Ink in motion** | Lines show cause and effect: input → processing → evidence. The page progressively explains the engineering. | Local drawing sequences and selected scroll annotations; sustained pinning stays in Experience. | Play an explanation on request or show its finished state. | Decorative path drawing that adds no understanding, or too much SVG painting. |
| **Paper theatre** | Folios hinge, notes unfold and layers reveal useful details. The notebook acts as a miniature stage. | A small number of carefully composed depth/reveal moments. | Explicit disclosures in document flow; flat, fully readable reduced version. | Complexity, text distortion and elaborate transitions delaying access. |

Selected direction: lead with Living workbench and test an explanatory ink sequence
in one project. Paper theatre remains a possible later signature treatment. The
other directions are retained as research alternatives, not additional scope.

## Skill routing: use the right tool for the next decision

Only load references relevant to the current section and task. The full installed
catalog is not a checklist to execute every time.

| Decision or phase | Lead | Supporting guidance | Concrete output |
|---|---|---|---|
| Understand the section and choose an intervention | Impeccable `shape`, `critique`, `audit` references | Existing content, screenshots, `better-layout`/`better-typography` when relevant | A small section brief: visitor action, focal moment, constraints, states and evidence |
| Resolve a particular UX question | UI-UX-Pro-Max explicit domain/stack search | `better-accessibility`, official documentation | Applicable rule and a checked implementation consequence; reject irrelevant search hits |
| Develop the material/motion idea | `motion-design`, Impeccable `animate`/`delight` | Taste motion reference as a selective second opinion | Trigger → action → settle → reverse/interrupt contract |
| Build component gestures or local state transitions | Existing `motion` skill and Motion MCP | `better-ui`, installed React/Next documentation | One owner per animated property, reusable behavior where it genuinely repeats |
| Change the Experience story | `portfolio-experience-story-director` | Relevant GSAP core/react/timeline/scrolltrigger/performance skills | Storyboard and responsive/reduced alternatives; major changes follow its concept process |
| Check whether the result feels generic | Anthropic `frontend-design` | Original brief and rendered evidence | Independent critique of specific decisions, not a replacement palette/font kit |
| Finish the slice | Impeccable `polish`, `adapt`, `optimize` | `web-design-guidelines`, accessibility, existing tests | Reviewed normal/reduced recordings and passing behavior checks |
| Find a genuine capability gap | `find-skills` | Official repository and source inspection | A narrowly justified candidate; local install only if needed |

Impeccable's [routing reference](../.agents/skills/impeccable/reference/routing.md)
already explains its command selection. `find-skills` discovers new tools; this
document supplies portfolio-specific orchestration. No extra workflow framework is
needed. Existing browser tools substitute for imported launcher-specific capture
commands; current review agents substitute for unregistered bundled agent roles.

Taste's starter, global aesthetic restrictions, fixed viewport sections and fake
contact defaults are outside this brief. UI-UX-Pro-Max should answer targeted questions;
do not generate a new palette and font system for an already established portfolio.

Before frontend implementation, run the project's pinned `modern-web-guidance`
workflow and read relevant installed Next docs. Verify APIs through Context7/Motion
MCP and official sources. Searchable skill data can lag installed framework versions.

## Section-by-section interaction proposal

| Surface and purpose | Proposed interaction | Input, fallback and limits | Main implementation surface |
|---|---|---|---|
| **Navigation:** locate the current chapter | Attached tabs answer hover/focus with a short pencil mark; selection settles into a clear active state. | Stable hit targets; native anchors and focus movement; direct-link/back navigation retained. | `Topbar`, `NotebookRail`, `SketchButton` |
| **Hero:** meet the maker and enter the work | One desk/portrait settling sequence; a paper note pivots very slightly around its attachment; a separate shadow responds to lift. | Content visible immediately. Fine-pointer depth only, bounded to the illustration. Touch gets press feedback; reduced mode is composed and still. | `HeroSection`, `TiltCard`, opening styles |
| **Buttons/links:** acknowledge intent | Paper compression for primary actions, a brief ink underline for text links, directional response where navigation has a direction. | Hover, focus, press, release and exit are designed separately. Move an inner surface, not the hit target. | Shared button/link primitives |
| **About:** explain the working process | Three process marks activate in order; a return line completes the build loop. Counters settle once instead of repeatedly demanding attention. | Keep prose and final values available without JS. Reduced mode shows completed process and numbers. | `AboutSection` |
| **Toolkit:** connect tools to evidence | A selected tool can open a short inline note linking to a real project that uses it. Without verified mapping, retain a simple visible label and restrained feedback. | Explicit button/disclosure; equivalent tap/keyboard; never invent expertise or put essential information only on hover. | `ToolkitSection`, verified skill/project data |
| **Projects:** explain what each system does | A visible “Run sketch” action plays a short conceptual sequence, settles and offers replay. A case-note disclosure can explain a source-backed decision. | No autoplay loop; interruptible and repeatable. Reduced mode shows labeled stages. Source links stay immediate. | `ProjectCard`, `ProjectDiagram`, `projects` data |
| **Experience:** make chronology readable | Within each existing station: heading → one meaningful relationship → evidence → reading hold. Keep the current route, order and pin structure for initial refinement. | Test slow/fast scroll, reversal, direct anchors, resize and live motion preference changes. Natural flow on smaller/shorter viewports. | `ExperienceJourneySection`, `ExperienceStoryDiagram`, GSAP timeline |
| **Education:** present a collected record | One small pencil bracket or record-stamp completion, followed by stillness. Real certificate details may use an explicit disclosure. | No fabricated credentials or decorative control affordances. Keep GPA and facts legible. | `EducationSection` |
| **Contact:** help a real action complete | Envelope/arrow responds to focus/press. A copy-email action may acknowledge actual clipboard success and offer a failure fallback. | Opening a mail app must not say “sent.” Announce real status accessibly; never submit a form during design testing. | `ContactSection` |

Project sketches should remain clearly **illustrative**, not simulated live metrics:

- Link-Shrink: request → Flask → Postgres acknowledgement → monitoring/runbook branch.
- DAIL: source records → entities and relationships → one explanatory cluster.
- Medical Document AI: documents → retrieval → context → answer → supporting source.
- Airbnb: example listings → a conceptual comparison/filter → settled comparison.
- Neural pipeline: job → queue → worker → monitored completion.

Check each sequence against the actual repository before writing new explanatory
copy. Quantitative plots require real data, units and scope. No invented benchmarks,
dashboards, testimonials or screenshots.

### Card interaction contract

Cards are an explicit part of the Living workbench pass. Their movement should
express the object and the available action, with a clear response and a settled state:

| Card type | Hover / focus | Press / activation | Exit and reduced motion |
|---|---|---|---|
| Project paper folio | Lift the inner paper surface slightly; shift the shadow beneath it; allow a small pointer-aware angle on fine-pointer devices. An ink mark identifies the available case-note action. | Brief compression, then open the selected inline case note beside the diagram. The separate Run sketch control plays the explanatory sequence. | Settle smoothly on pointer exit; keep the note open until explicitly closed. Reduced mode uses an ink/border state and immediate disclosure without tilt or lift. |
| Pinned note or interactive tool card | A small damped pivot around the attachment point, with the pin staying anchored. Keyboard focus gets a clear ink outline and action label. | A concise paper press; reveal useful, verified detail only where a disclosure exists. | Return to the resting pose without a perpetual floating loop. Touch uses press/selection feedback; reduced mode keeps the static selection indicator. |
| Reading-only record or panel | Preserve the material depth and readable composition without implying an unavailable action. | Any actual link or disclosure inside receives its own feedback. | Remain settled while the visitor reads. |

Keep the pointer target and neighboring layout stable while an inner surface moves.
Bound pointer tracking to the hovered card and stop it on exit, offscreen, or hidden
tab. Review hover, edge entry/exit, focus, press, rapid repeat input and mobile tap.
Do not let a parent tilt compete with a GSAP-controlled transform or distort text.
The first project folio calibrates lift, angle, shadow and settling before reuse.

## Material and technical contract

Use scanned/generated texture assets and authored illustrations where they improve
the material. Preserve existing art when it carries identity. Paper needs consistent
contact shadows, restrained edge irregularity and plausible attachment points.
Keep substantial texture and shadow work static; animate a separate layer's transform
or opacity where suitable. Prototype expensive masks/filters only in a bounded region.

Initial timing ranges for browser judgment: 100–150ms feedback, about 220–320ms to
settle, 500–800ms for a deliberately illustrated beat. These are starting values,
not rules to apply mechanically. Paper should not bounce like rubber. One focal
movement should lead while surrounding content is quiet.

| System | Ownership |
|---|---|
| CSS | Simple colour, underline and focus transitions |
| Motion | Independent component gestures, local sequences and state transitions |
| GSAP | Experience scroll progress, pinning and chapter choreography |
| Lenis | One existing smooth-scroll driver; never add a second ticker alongside autoRaf |

Do not let two systems write the same transform/opacity. Use separate nested surfaces
when independent gestures coexist with a scroll-controlled parent. Motion values can
avoid React renders per pointer frame. Stop decorative work offscreen/in hidden tabs;
keep effects interruptible and clean up on unmount and breakpoint changes.

Use SVG for interactive explanatory graphics. For genuinely raster motion, compare a
short video with poster against GIF before selecting an asset format. Avoid adding
another animation library, Framer site migration, WebGL engine, Rive runtime or paid
plugin until a concrete prototype establishes a need.

The user selected inline case notes beside project diagrams, preserving page context.
Use explicit accessible disclosure controls and readable mobile flow. A focused
case-study dialog is outside the selected first pass.

## Browser evidence and acceptance

Existing tools cover the needed work: Playwright MCP for exploratory input, local
Playwright Test for repeatable cross-browser behavior, Chrome DevTools MCP for video
and frame/performance diagnosis, Motion MCP and Context7 for API verification.
No additional MCP server was installed.

Assign one owner to each browser profile. A successful agent-session smoke check was
followed by a profile-in-use error from another agent's Chrome instance. Use the
owning session or separate isolated contexts; do not terminate unrelated browsers.
Tool capability is not the same as readiness in every parallel agent session.

For every changed interaction:

1. Record idle → hover/focus → press → release → settled → exit, including an interrupted
   and repeated activation. Inspect intermediate frames, not only final screenshots.
2. Record slow forward scroll, reversal and fast passage for scroll-linked moments.
   Capture normal and reduced motion using the same path and region.
3. Check desktop 1440×1000, short desktop 1366×768, mobile 390×844 and 320px width.
   Test Experience's breakpoint crossings, direct `#experience` entry and resize
   while inside the scene; preserve single-pin creation and cleanup.
4. Confirm keyboard order, visible focus, touch parity, stable hit targets, labels,
   reduced-motion changes while active, no-JavaScript readability and no overflow.
5. Measure production behavior separately from video recording: frames, long tasks,
   paint/layout cost and layout shifts. Report local conditions; do not describe a
   local result as real-user performance. Preserve the current loading budget and
   reject unnecessary new client dependencies or unbounded loops.
6. Run tests appropriate to changed behavior, then the existing production regression
   and cross-engine checks for the integrated slice. Keep review videos/frames in the
   existing ignored test/review output locations and record material findings in docs.

For autoplay that meets WCAG's pause/stop/hide conditions, provide the required
control. A future site-wide motion preference should govern the companion and
decorative loops consistently. Do not rely on an Experience-only toggle for new
page-wide behavior.

## Delivery sequence and decision points

1. **Calibrate one slice:** hero + shared button + one project sketch. Capture short
   comparisons at normal/reduced motion and desktop/mobile. This determines motion
   intensity and material response before broad propagation.
2. **Build the interaction language:** navigation, shared feedback and optional
   disclosures. Verify focus/touch/interruption before reusing them.
3. **Develop the chapters:** About, Toolkit and Projects, followed by Education and
   Contact. Review and fix each slice before moving on; preserve truthful content.
4. **Refine Experience:** begin with pacing inside the existing story. If layout,
   pinning, scroll distance, dependencies or metaphor change, follow the existing
   story-director's exactly-three-concepts workflow before code changes.
5. **Integrate and review:** independent visual/motion review, responsive and
   cross-browser regression, production performance check, then final local preview.
6. **Explore the companion separately:** only after the underlying interactions work.
   Keep publication local unless explicitly authorized later.

The approved pilot covered the hero, shared button and Link-Shrink sketch before
the interaction language was applied to the remaining chapters.

## Implementation record

The previous website and installed design skills are preserved at local commit
`110d4e4` on `codex/sketchbook-premium`. This implementation lives on the separate
`codex/living-workbench` branch. No remote publication is part of this pass.

- **Material feedback:** stable outer button/card targets contain moving paper
  surfaces. Fine-pointer cards respond with bounded angles and a separate shadow;
  pins remain attached. Touch receives press feedback on actual controls. Reading
  panels stay settled, with no perpetual floating loop.
- **Opening and navigation:** the portrait and desk notes settle once. Button ink,
  chapter marks and icons acknowledge input. Section links move keyboard focus;
  mobile chapter tabs reveal the current chapter without scrolling the document.
- **About:** process marks complete once. Counters start when the statistics grid
  itself enters view, then stay settled. Final values remain available to assistive
  technology, reduced-motion users and visitors without JavaScript.
- **Toolkit:** native disclosures connect tools to exact matching project tags.
  Unmapped tools remain readable labels. Project links retain native navigation.
- **Projects:** all five conceptual diagrams have explicit Run/Stop/Replay controls
  and inline case notes. Sequences stop offscreen, when the tab is hidden, or when
  reduced motion is enabled. Reduced mode offers a static ordered explanation;
  animation failure falls back to that explanation. In full motion, the explanation
  opens with Run and remains after completion, avoiding a delayed layout change.
  No live data is implied.
- **Experience:** a short gradient at the existing reveal edge blends the road into
  the paper. The single road, chronology, timeline, desktop pinning thresholds and
  natural-flow fallback retain their existing structure.
- **Closing:** education record marks complete once. Copy email reports actual
  clipboard success or a useful fallback; opening a mail app never claims delivery.

No new dependency, animation runtime or raster asset was needed for this pass.
Motion owns local gestures/sequences, GSAP retains Experience, and CSS owns simple
ink/focus transitions. Browser review caught conflicting SVG attribute/style owners
and a mobile counter firing before the numbers were visible; regression checks now
inspect intermediate rendered states as well as the completed UI.

### Verification record

- The optimized production build, standalone TypeScript check and whitespace check
  pass. `npm audit` reports zero vulnerabilities; no dependency was added.
- The production Chromium suite passes all 64 checks collected before the final
  narrow-screen regression was added. It includes computed SVG visibility, actual
  intermediate counting, Stop/Replay, offscreen cancellation, live reduced-motion
  changes, native disclosures, keyboard navigation, clipboard success/failure and
  readable content without JavaScript.
- Independent source review found no remaining material correctness or security
  issues after the counter and SVG fixes. No credential patterns were found in the
  changed source, tests and documentation.
- Desktop 1440×1000 and mobile 390×844 visual review covered every chapter, all five
  active sketches, open notes, pin anchoring and the road reveal. A production
  recording confirms that Run reveals the recap immediately and Stop/Replay does
  not change card height or page scroll position afterward.
- Narrow-screen review found an inherited no-wrap rule in the hero plan note.
  Allowing normal wrapping preserves the paper and its content at 320px. Expanded
  toolkit notes were checked in 21 visible states (seven tools across three engines)
  and fit without clipping; closed disclosure geometry was excluded from that check.
- After rebuilding the wrapping correction, all seven foundation tests pass,
  including the new 320px regression. Chromium, Firefox and WebKit each pass the
  320px layout check; larger 390, 768, 1024, 1200 and 1440px checks also pass. Road
  reversal, direct entry, resizing, motion-toggle cleanup, touch and keyboard flows
  retain their expected behavior across those engines.
- Firefox and WebKit also pass four controlled-clock playback cases covering
  Link-Shrink and DAIL: painted token/focus/route, token movement between sampled
  times, decreasing route offset and Stop/reset. These establish functional states,
  not smooth real-time playback. Both headless engines showed sparse real-time
  animation frames in this Windows environment.
- A local Firefox profile attributes most playback cost to its software renderer,
  rather than JavaScript, style calculation or layout. The exact bundled Firefox
  revision [disables hardware compositing in headless mode](https://github.com/mozilla-firefox/firefox/blob/f1b6c0f86b96b7e0688c26f65803576f27cdaf88/gfx/thebes/gfxPlatform.cpp#L2375).
  Material, transform, containment, separate-SVG and Canvas prototypes did not
  establish a useful full-page fix; none was applied to the application. Normal
  hardware-accelerated Firefox/Safari smoothness remains unmeasured. The captured
  profile identifies rendering cost, not a particular faulty graphics primitive.
- A production Lighthouse 13.6.0 mobile snapshot reports Accessibility 100, Best
  Practices 100 and SEO 100, with no failed checks. It excludes performance scoring
  and is an automated structural audit, not assistive-device certification.
- A separate quiet Chrome 157 production interaction trace at 1440×1000, DPR 1,
  without CPU/network throttling or simultaneous video recording sampled 1,728
  project-animation frames over 11 seconds: median 6.1ms, p95 6.2ms, maximum 36.3ms, with
  no frame over 50ms. The observed Run interaction was 51ms; no long tasks were
  observed after initial load. These are local lab observations, not field metrics.
- A separate 5.28-second cold-cache landing trace measured LCP 249ms and CLS 0.00.
  This is a landing-only result. The longer scripted jump/reversal trace recorded
  CLS 2.55 at the Experience pin boundary; it must not be presented as a whole-session
  zero-CLS result. Its late LCP candidate was a project card exposed by programmatic
  scrolling before the first trusted input, so it is excluded from landing metrics.
  A native PageDown/PageUp control confirmed the intended fixed stage through all
  four chapters and natural exit/re-entry, without additional page-position
  correction. Its three pin-boundary shift entries had recent user input, making
  eligible keyboard-control CLS 0; this does not establish wheel-scroll CLS or the
  absence of pin lifecycle shifts.

### Desktop verification retry

The desktop-only retry reproduced a real Experience entry defect with trusted
wheel input. The original stage snapped early by up to 154px in the regression;
the separate quiet run recorded a maximum session-window CLS of 1.8168. Disabling
`anticipatePin` removed that visible snap, but fixed-position lifecycle shifts
still produced CLS 1.8031. Transform pinning with no anticipation preserves the
same stage, spacer, timeline, chapter order, thresholds and scroll distance while
keeping its layout box stable across the boundaries.

A combined native-control flow found stale boundaries after upstream content grew:
opening Link-Shrink's note moved Experience by 80.609px; its Run recap increased
the displacement to 121.5625px. A scoped `ResizeObserver` now watches preceding
sections and coalesces real size changes into a boundary refresh. It does not
observe Experience or its spacer, move focus, change the URL or scroll to the
section. A separate regression covers note opening, closing and Run/Stop recap
growth; it reproduced both offsets before the fix.

A temporary transform hint prepares the single stage near the viewport and is
removed on departure or responsive/motion cleanup. A browser-only comparison
reduced the initial entry stall from 248.5ms to 48.5ms before that hint was adopted;
the final built behavior is checked separately below.

The new `experience-wheel.spec.ts` regression checks 102 trusted wheel events:
slow and fast forward/reverse traversal, sampled positions before/during/after
every traversal, stage geometry within 2px, and maximum session-window CLS ≤0.1.
It fails against the original implementation and passes with the correction.
A separate quiet production run records CLS 0 and exact requested scroll
displacement. Its median/p95 frame intervals are 6.1/6.2ms, with one 248.5ms
outlier near first entry; that outlier is retained in the evidence.

The final production build with the temporary hint records CLS 0, all 102 trusted
wheel events, exact ±5400px settled displacement, median/p95 intervals of
6.1/6.2ms and a maximum of 42.3ms. No interval exceeded 50ms and no long task was
observed in that quiet run; recording and frame extraction were kept separate.
These remain local lab measurements. The complete Chromium suite passes all 67
tests. After the final observer cleanup safeguard and native-scroll fallback,
the production build and all three affected wheel/expansion/live-motion
regression checks pass again. Review
found no remaining correctness or security blocker; dependency audit reports zero
vulnerabilities.

The exact 1366×768 desktop and 720×500 CSS viewport both pass section availability,
horizontal overflow, natural Experience chronology and keyboard-focus checks.
The latter is equivalent reflow for a 1440×1000 viewport at 200%, not a native
browser zoom test. Baseline and corrected artifacts are preserved separately
under `.playwright-mcp/workbench-review/retry/` with source/build identifiers.

A clean, regular-window Firefox 153 retry passes all five native Run/Stop/Replay
flows with visible real-time token movement and completed recaps. Observed playback
averages range from 47.2 to 88.8 frames/second; idle is about 166. Opening project
recaps, a case note and a Toolkit disclosure before the road also passes, with
maximum sampled stage-position error 0.117px. The window stayed visible and focused.
Hardware compositing could not be established, so these results do not certify
hardware-accelerated Firefox or Safari. Earlier attempts involving an unavailable
diagnostics tab stalled even the home page and are retained as failed harness runs.

The OS-reduced-motion + explicit Experience Full override uses native scrolling
because Lenis is disabled. Transform pinning produced blank recorded frames in
Chrome and transient 700px position errors in Firefox on large wheel steps.
That specific path now retains fixed pinning with no anticipation; a live OS
preference change also rebuilds the correct strategy. The normal reduced story
remains unpinned. Chrome's targeted fallback recording has continuous stage
content in the inspected forward/reverse frames, 12 trusted wheel events and
zero sampled position error. The tradeoff is fixed-boundary session-window CLS
1.3231 in that explicit override, separate from the normal smooth-wheel CLS 0.
Default PageDown/PageUp entry and reversal recordings also show no blank stage
in the inspected frames. Rendering hints and pin styles clear on reduced/short
layouts and restore exactly one pin when Full motion is enabled again.

The scoped Firefox fallback retest passes native keyboard input, live
fixed/transform preference switching and cleanup, and removes the earlier
interior 700px drift. Two transient boundary position samples remain; a separate
recording shows a brief reverse-entry flash in this OS-reduced + explicit-Full
mode. This edge is not counted as a clean visual pass. Default smooth-wheel
behavior and the five project interactions have separate passing evidence.
A temporary local build disabling 3D transform promotion and the layer hint for
that fixed path did not improve the recorded flash; the experiment was removed.

Recordings, still frames, intermediate failure evidence and local browser reports
are kept under `.playwright-mcp/workbench-review/`; Playwright runner artifacts are
under ignored `test-results/`. These are local review evidence, not published assets.
No contact message was sent. Physical-device testing, screen-reader hardware testing
and numeric code coverage were not performed.

## Later character experiment

Start with one custom character study that belongs to the existing illustration style
and one journey between two sections. Prototype idle → walk → anticipate → jump or
rope descent → land → settle, including reverse-scroll behavior. Test whether it adds
charm without covering text, links or controls.

A 2D sprite or articulated SVG plus the existing GSAP MotionPath capability is a
plausible first approach. Path geometry, pose timing, landing contact/shadow and
resize behavior need custom work. No new character runtime is justified yet.

Keep its movement corridor outside reading and hit-target regions; offer hide/pause,
use a static reduced-motion alternative, stop offscreen work, and design a separate
mobile treatment. Do not animate every pixel of scroll into a new pose or make the
character necessary for navigation. ChatGPT Work Pets tools are for a different
product and are not a website animation pipeline.

## Research sources

- [Impeccable routing and commands](https://github.com/pbakaus/impeccable/tree/b49177d32788f2dc585c42831d845dacf1ebed2c/.agents/skills/impeccable): diagnosis, scoped refinement and motion evidence.
- [Taste motion reference](https://github.com/Leonxlnx/taste-skill/blob/f6b76575f949707b4e3c37cd86cb44b0b98643e8/skills/taste-skill/references/motion.md): selective interaction craft; project overrides are documented above.
- [Motion values](https://motion.dev/docs/react-motion-value), [hover](https://motion.dev/docs/react-hover-animation), [accessibility](https://motion.dev/docs/react-accessibility): component input and reduced-motion implementation.
- [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/), [React cleanup](https://gsap.com/resources/React/), [MotionPath](https://gsap.com/docs/v3/Plugins/MotionPathPlugin/): responsive timelines and possible character path work.
- [Lenis integration](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger): preserve a single scroll driver.
- [Playwright MCP](https://github.com/microsoft/playwright-mcp), [trace viewer](https://playwright.dev/docs/trace-viewer), [videos](https://playwright.dev/docs/videos), [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp): interaction evidence and browser tooling.
- [Rendering animation efficiently](https://web.dev/articles/animations-guide), [video instead of GIF](https://web.dev/articles/replace-gifs-with-videos): asset and rendering choices to evaluate.
- [Native dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), [WCAG hover/focus content](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), [pause/stop/hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), [animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions): interaction alternatives and user control.

## Status against this plan (2026-11-24)

Passes 2–4 built on the pass-1 implementation above; details are in
[workbench-pass-2-goal.md](workbench-pass-2-goal.md) and `CHANGELOG.md`.

| Plan item | Status |
|---|---|
| Navigation | Done. Pass 2 added a seven-column phone layout so every chapter fits without sideways scrolling. |
| Hero | Done. Pass 2 added living eyes that follow the pointer, glance with scroll and blink, built from the original art. |
| Buttons and links | Done. Pass 3 gave every control a hand-drawn pencil frame; the primary action is a torn red-paper label. |
| About, Toolkit, Projects, Education, Contact | Done as proposed. Toolkit gained project counts; the cards became deckled paper in pass 3; project cards size to their own content (pass 5). |
| Experience | Done. The polished story (pencil underdrawing, dated stops) replaced the original in pass 3, and its title now uses the shared pencil stroke (pass 5). Concept B, "One System, Redrawn", is built at `/lab/experience/one-system` and waits for approval. |
| Card interaction contract | Done in pass 1; pass 3 aligned the card materials. |
| Material contract | Done: one light direction, deckled sheets, torn tape, wire binding, grain that scrolls with the page. |
| Motion ownership | Kept: CSS for transitions and the new scroll-drawn underlines and dividers; Motion for gestures; GSAP for Experience; Lenis as the single scroll driver. |
| Site-wide motion preference (pause/stop/hide) | Done in pass 2 (top-bar switch, remembered between visits). |
| Viewports 1440 / 1366 / 390 / 320, reduced motion, keyboard, no-JS | Done. Pass 4 added a frame-by-frame visual sweep with real wheel input. |
| First-screen fit: hero, About, Toolkit, Education (pass 5) | Shipped 2026-11-24 from the lab. On desktop widths each chapter is one screen tall at 14–16" laptop sizes and lands at the top when its tab is used. The hero shows its buttons, illustration and pinned desk notes; Toolkit shows five tools per row; Education's study cards tighten with screen height. `tests/e2e/first-screen.spec.ts`. |
| Contact spacing (pass 5) | Owner declined the lab's one-screen Contact and kept the original design. Shipped instead: Contact lands at the top (it landed 166 px down) with just enough top padding to clear the top bar, and the bottom padding before the footer drops from 109–124 px to 28–48 px. |
| Projects (owner brief, 2026-11-26) | Shipped from the lab 2026-11-26. The tab lands on "03 / Selected work" (80–96 px, like About, Toolkit and Education). Cards 2+ sit two per row; sketches are still drawings (Run sketch removed); each proof point is folded into its description, ruled and underlined in the card colour; chips and GitHub / Live demo links match the deployed site; titles fit one line; copy edited for AI-writing tells. `tests/e2e/project-interactions.spec.ts`. |
| Experience: one card, named stops (2026-11-27) | Shipped from the lab. National Informatics Centre uses the same card as the other chapters, with its key impacts in the hero's yellow checklist note (`ChecklistNote`); the old NIC card and its styles are removed. Road stops name the company and dates in larger type and are links: in the pinned story a stop scrolls to its chapter, otherwise to its card. The progress strip names what each chapter taught (`lesson`). `tests/e2e/portfolio.spec.ts`, `experience-polished.spec.ts`. |
| Footer, Toolkit and hero voice (2026-11-27) | Shipped from the lab. Projects ends with a centred View all projects link and two taped paper notes that reveal on scroll and lift on hover; Toolkit icons are in colour, name themselves in a paper tag on hover, and open their projects in a native popover note; the compact phone Toolkit; the hero voice line. The avatar note now also shows Scene 05 during Experience. `chapter-interactions.spec.ts`, `project-interactions.spec.ts`, `first-screen.spec.ts`. |
| Production performance | Checked in pass 2 (CLS 0, LCP 0.19–0.37 s, both local); not re-measured after passes 3–4. |
| Cross-engine | Chromium 89/89. Firefox and WebKit, key specs: 78/82. The 4 remaining failures are three WebKit anchor-scroll trajectory checks (headless WebKit starts drawing about 1.5 s late in this Windows environment, so the test sees too few frames) and one Firefox case where clicking during wheel inertia leaves the URL without `#about` (unresolved). Real Safari is untested. |
| Companion / character | Partly done: torn-sheet scene changes and living hero eyes. The walking character stays a later experiment; Rive is the recommended runtime. |

Not done: physical devices, screen-reader hardware, real Safari, and an independent code
review (attempted, but interrupted by a usage limit).

## Next milestone backlog (kept current)

Updated 2026-11-24. Move an item to the status table above when it ships.

### Built in the lab, awaiting the owner's approval

These run on `/lab/first-screen`, the home page plus the proposals scoped to that page.
`tests/e2e/lab-first-screen.spec.ts` pins the targets.

| Item | Before (home) | Lab result |
|---|---|---|
| Contact form on the letter | Write me a note opens the visitor's email app. | The letter turns over to a short form (name, email, note) on its back; Send emails it to Nikhil through Web3Forms (free, 250 notes a month, public access key in `PUBLIC_WEB3FORMS_ACCESS_KEY`, spam trap). Without a key, or if sending fails, the note opens in the email app instead. Reduced motion swaps the sides without turning; without JavaScript the button stays an email link. |
| No Motion switch | The top bar has a Motion switch (System / Full / Reduced); it is also the WCAG 2.2.2 stop control for the hero eyes, which blink and glance on a timer. | The switch is gone and the site follows the OS reduce-motion setting. The hero eyes rest 5 s after the last pointer move or scroll and wake on the next one, so nothing moves on its own for more than 5 s. When this ships, also stop reading a stored switch choice (keep `?motion=` for tests). |

### Unfinished from this plan

- **Releases:** GitHub releases v1.0.0 (2c9482f, first static deploy), v2.0.0 (fe7560f, Next.js migration) and v2.2.0 (c274ddd, live site) exist on `Nikhil123n/nikhilarethiya`. The `codex/living-workbench` work is unreleased until it is pushed and merged.

- **Live demos (owner, 2026-11-26):** every project with a repository shows a Live demo
  button, but no project in `src/data/projects.ts` has a demo URL yet, so each Live demo
  link points to the same GitHub repository as its GitHub link (lab: `labProjects` in
  `src/app/lab/first-screen/page.tsx`). Add real `liveDemoUrl` values for Link-Shrink, DAIL
  Living Case Graph, Airbnb Recommendation System and Neural Data Processing Platform.
  Medical Document AI has neither source nor demo, so it shows neither.

- **Concept B ("One System, Redrawn")** is built at `/lab/experience/one-system`. The owner is keeping it there for now; a swap into the home page needs approval.
- **Walking character:** recommended path is one rigged Rive puppet loaded after the page is idle, with ScrollTrigger driving progress and jump/land triggers, a static pose under reduced motion, and the existing site-wide motion switch as its pause control.
- **Cross-engine:**
  - three WebKit anchor-scroll trajectory tests are environment-limited in headless WebKit on Windows;
  - one Firefox click-during-wheel-inertia case leaves the URL without `#about`, unresolved.
- **Not yet verified:** real Safari, physical phones, screen readers, a production performance trace after passes 3–5, and an independent code review.
- **On hold by the owner:** About stats replacement (proposal in [workbench-pass-2-goal.md](workbench-pass-2-goal.md)).

## Next session: Projects (owner brief, 2026-11-26)

The backlog above is on hold until the current work is right. Build these in
`/lab/first-screen` first and move them to home only on the owner's approval.

1. **Projects tab landing.** It stops with the section divider and a lot of empty paper
   above the heading; the other tabs land at the text. Do the same as About, Toolkit,
   Education and Contact: `scroll-margin-top: 0`, with the section's top padding just
   clearing the top bar.
2. **Cards 2–5 fit one laptop screen each.** They are about 955–1,010 px tall at
   1366–1920 px widths (Link-Shrink, in the wide layout, is 581 px). Reduce reading load:
   - Remove the caption under each sketch (e.g. "From rows of information to
     relationships worth exploring.").
   - Run sketch currently reveals a 4-step list. Replace that list with the step text the
     sketch already shows beside the Stop sketch button (e.g. "Relationships connect the
     case records.", "The whole picture, ready to explore."), so nothing extra opens.
   - Show the technology tags as pencil-framed chips (the `pencil-box` frame), like the
     owner's earlier card design: Python / Flask / Prometheus… as separate boxes.
3. **Run sketch works.** Verified 2026-11-26: the label changes to Stop sketch and the
   dot travels along the route on every card, including at 1366×657 with wheel scrolling.
   The owner confirmed this; only the reveal behaviour in item 2 changes.
