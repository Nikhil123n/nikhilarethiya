# Changelog

All notable changes to this portfolio are tracked here.

## Unreleased

### Workbench pass 3 (2026-11-23)

- The polished Experience story replaces the original on the home page: pencil underdrawing of the route, dated stops, ink travelling station to station, complete paper chapter cards.
- Every remaining straight box is hand-drawn: deckled paper for stat notes, the process note, toolkit ledger, project folios and education records; pencil-framed buttons, chips and toggles; a torn red-paper primary button.
- The neural pipeline project card now matches its repository (Django job wizard, SpikeInterface worker, Nginx/Supervisord; no Celery, PostgreSQL or job queue).
- Site description updated to describe the person.

### Workbench pass 2 (2026-11-22)

- Hero portrait has living eyes: they follow the pointer, glance with scroll, wander when idle and blink, built from the original art with no new dependency. The rest state matches the drawing.
- One site-wide motion switch in the top bar replaces the Experience-only toggle; it is remembered, honours `?motion=`, and silences CSS motion too.
- The corner avatar tears its finished scene sheet off the pin instead of swapping images.
- Chapter titles get pencil underlines and chapter dividers draw across as the reader scrolls (CSS scroll timelines); reading progress is a red-pencil line.
- Paper materials: wire spiral binding with highlight, shadow and punched holes; torn translucent tape; deckled hero notes and contact letter; shadows re-cut for top-left light; paper grain now scrolls with the page.
- Toolkit logos are pencil-tinted until hovered or opened; tools show a circled count of the projects that use them; the Django mark no longer clips.
- Phones show all seven chapter tabs without sideways scrolling.
- Review page `/lab/experience` (not linked, noindex): a polished Experience variant (pencil underdrawing of the route, dated margin notes, complete paper cards) and three storyboarded concepts for a bigger change. The home Experience is unchanged.
- Hero and contact copy name data, backend and AI infrastructure work; Medical Document AI states it has no source; Neural pipeline links its repository; social preview card added.
- Performance and accessibility: the Experience road ships as a 256 KB WebP (was 1.7 MB); 15 MB of drafts leave `public/`; 299 dead CSS rules removed; top-bar blur removed; text-safe ink tokens fix copy-email contrast; hero image uses eager loading instead of the deprecated `priority`.

### Earlier

- Migrated the portfolio root to Next.js App Router, React, TypeScript, and Tailwind CSS while preserving the static site at `/legacy/`.
- Rebuilt Home, About, Toolkit, Projects, Experience, Education, Contact, navigation, progress, avatar, and footer as reusable components backed by typed data files.
- Added Motion micro-interactions, Lenis smooth scrolling, and a reduced-motion-safe GSAP ScrollTrigger Professional Experience road journey.
- Preserved and inventoried the sketchbook artwork under `public/assets/` with semantic aliases for app usage.
- Updated CI to install lockfile dependencies, typecheck, build, and run Playwright browser smoke tests for the Next.js application.
- Added Dependabot configuration for monthly GitHub Actions updates.
- Added pull request and issue templates.
- Documented the recommended GitHub workflow, branch protection, secrets, and release process.
- Reduced Dependabot noise by grouping GitHub Actions updates into one monthly pull request.
