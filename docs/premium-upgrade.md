# Portfolio craft upgrade

## Direction

An engineer's field notebook: personal, precise, tactile, and evidence-led. Preserve the established warm paper, red pencil, blue/green annotations, Patrick Hand/SC typography, marker wordmark, colored chapter tabs, pushpins, illustrated portrait, and continuous experience road. Improve composition and craft without replacing the identity with a generic portfolio template.

The user requested an autonomous whole-site review and implementation on 2026-11-19. Work is on `codex/sketchbook-premium`, following the user's requested verification, PR, review, and merge workflow.

## Baseline

Starting commit: `c274ddd`. Desktop/mobile section captures are in ignored `test-results/baseline/`.

- Hero notes obscure the portrait; supporting decoration competes with the primary illustration.
- About contains statistics without a personal introduction.
- Toolkit names require hover or keyboard focus.
- Project visuals repeat generic motifs; every Live Demo currently falls back to GitHub, and two repository links actually target the profile.
- The floating avatar overlaps content and controls.
- Shared reveal components render essential content at zero opacity without JavaScript. The existing no-JavaScript test only covers Experience.
- Scroll progress causes the full section tree to rerender; pointer decoration updates global inherited properties.
- Section navigation scrolls without moving keyboard focus, and there is no skip link.
- The unconfigured contact form presents a disabled action with an implementation-only tooltip.

## Implementation areas

1. **Foundation:** progressive motion, isolated scroll progress, native navigation semantics and focus, compact non-obscuring companion, purposeful interaction feedback.
2. **Opening:** a composed portrait-led hero, concise introduction, a real About narrative, compact responsive statistics, and a small illustrated engineering process.
3. **Projects:** evidence-led case folios, five distinct conceptual system diagrams, clear technology hierarchy, honest source/demo/contact actions, and complete static content.
4. **Supporting chapters:** legible toolkit labels, a coherent education spread, and a useful correspondence-style contact finish.
5. **Experience:** retain road, chronology, pinning structure and motion ownership. Refine visual consistency, clipping, readable evidence, and keyboard/reduced-motion behavior incrementally.
6. **Integration:** unify type and spacing, review every section at real viewport boundaries, check motion and every interaction, remove regressions, and record validation.

## Content and graphics rules

- Preserve real roles, dates, education, outcomes, and existing supported numbers.
- Use conceptual system diagrams with meaningful labels; do not invent performance plots, dashboards, metrics, endorsements, or product screenshots.
- Reuse original artwork where it carries the established identity. Keep explanatory text in HTML or accessible SVG.
- Project data needs source checking: the linked Airbnb repository appears to use a different stack than the current portfolio description. Do not add new unverified claims.
- No new dependency is needed for this direction. Use React, CSS, Motion, GSAP, and existing assets with clear ownership.

## Acceptance

- All seven sections have clear hierarchy and a consistent visual language at 320, 390, 768, 1024, 1200, 1440, and 1920px widths.
- No horizontal overflow, cropped essential text, overlapping controls, or content-obscuring floating elements.
- Every project and essential section remains readable without JavaScript; reduced motion preserves content and navigation.
- Keyboard users can skip chrome, navigate to a section, and reach its controls in document order.
- Project links accurately describe their destinations; contact offers a usable action even without a form endpoint.
- Motion guides attention, is interruptible, respects reduced motion, and does not depend on full-page scroll rerenders.
- Existing behavior tests and new regression tests pass; production build, TypeScript, dependency audit, and responsive visual review complete.
- Browser and measurement limitations are reported honestly. No claim of perfect aesthetics or fabricated test coverage.

## Validation log

Implemented the full seven-chapter upgrade, with generated material assets, preserved portrait identity, distinct project diagrams, truthful source links, visible toolkit labels, education hierarchy, and functional contact routing.

Verification on 2026-11-21:

- Production build and TypeScript pass; `npm audit` reports zero vulnerabilities.
- The production Chromium suite passes all 41 checks, including the final surface and WebKit refinements.
- Chromium layout checks pass at 320, 390, 768, 1024, 1200, 1440, and 1920px. Firefox and WebKit checks pass at 390, 768, 1200, and 1440px. Every case confirms seven sections, five projects, no horizontal overflow or page errors, keyboard skip/chapter focus, and reduced-motion layout. All three engines also pass single-pin creation and motion-toggle cleanup.
- New regression checks cover no-JavaScript section/stat visibility, all five projects, meaningful diagram descriptions, truthful destinations, keyboard skip/navigation focus, visible toolkit names, companion bounds, and live reduced-motion cleanup/recreation.
- Contact tests also pass in separately built configurations with no contact values (GitHub fallback) and with an HTTP(S) endpoint (native field validation). The normal local configuration exercises the mailto correspondence action. No form was submitted and no configuration file was modified.
- Independent source review findings were addressed: diagram accessible names now explain actual flows, and the configured mailto endpoint uses the correspondence fallback instead of a form.
- Independent visual review found baked-in lettering in an old paper PNG and a mobile road/caption collision. Clean grain replaces the old image and the natural road reserves a caption strip.
- A second rendered review confirms both visual corrections; all seven desktop and mobile chapters were inspected, including intermediate pinned experience chapters.
- A production Lighthouse mobile snapshot reported Accessibility 100, Best Practices 100, SEO 100, with no failing checks. This is an automated audit, not a substitute for assistive-device testing.
- A local unthrottled production trace measured LCP 309ms and CLS 0.00. These are local lab observations, not deployed or real-user performance claims. The trace also identified an oversized hero request; its responsive sizes now reflect the 560px maximum.
- A 30-step scroll probe produced zero React commits after progress was isolated, versus 59 in the baseline probe.

No external contact form was submitted. Physical-device and screen-reader hardware testing and numeric code coverage were not performed. The legacy site and unrelated local tooling remain outside this redesign.

## Material assets

Generated with the built-in image-generation tool; optimized to WebP with Sharp. Original source artwork is preserved.

- `public/assets/materials/cotton-paper.webp`: 768 × 768, 64,328 bytes. Reusable fine cotton grain, with quieter opacity on the page and a stronger material presence on loose sheets.
- `public/assets/avatars/working-at-desk-cutout.webp`: 1300 × 1210, 442,666 bytes, genuine alpha. Cleans the existing working portrait's duplicate figure and rectangular brown backdrop while retaining its hand-drawn identity.

### Paper prompt

Use case: photorealistic-natural. Asset type: a seamless material texture for an engineer's hand-drawn sketchbook portfolio website. Create a square orthographic macro scan of fine warm ivory uncoated cotton notebook paper, close to #f8efe3. Tangible cellulose fibers, minuscule irregular pores, tiny scattered graphite dust flecks, nuanced pressed grain and barely perceptible warm variations. Classic archival stationery, subtle and believable rather than grungy. Uniform diffuse scan lighting across the entire surface. No objects, no text, no lines, no borders, no folds, no vignetting, no shadows, no gradients, no decorative patterns. Edge-to-edge paper with seamless repeat-friendly edges. Texture must remain delicate enough to sit behind black handwritten text. High resolution, tactile photographic microdetail.

### Portrait edit prompt

Use case: background-extraction with precise-object-edit. Edit this supplied portfolio illustration, preserving the exact main person's identity, face, glasses, hairstyle, blue hoodie, seated posture, hands and established pencil/ink/watercolor rendering style. Preserve main laptop with NA mark, coffee mug, pencils, sketchbook, loose notes, and central tabletop under these objects. Remove the cropped duplicate person at the far right and any fragment at the bottom. Remove ALL brown rectangular background and dark backdrop; isolate the single main vignette on genuine transparent background. Complete the right and bottom edges naturally with soft sparse pencil hatch contours of the desk, no rectangular frame, no added objects or text, no new character. Keep the vignette balanced with generous transparent margins all around and no clipping. The result should be the SAME charming hand-drawn artist-engineer illustration cleaned for a warm ivory paper website, not a new photoreal person. Retain detailed pencil texture and original colors. Transparent background.

### Rendering reference

Material shadows remain static; entrance and hover motion use transforms and opacity, following [web.dev's animation rendering guidance](https://web.dev/articles/animations-guide). The short project ink-flow stroke animation is confined to the hovered/focused diagram and disabled with reduced motion.
