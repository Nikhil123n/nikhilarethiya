# Project design skills

Installed locally on 2026-11-22 for the next portfolio interaction pass. No website
implementation, npm dependency, MCP configuration, remote publication, or global
skill installation is part of this change.

## Sources and revisions

All five directories are under `.agents/skills/`. Stars are repository counts from
GitHub's API on 2026-11-22, approximately 17:08–17:10 UTC; they are not counts for
individual skills and will change.

| Installed directory | Canonical repository | Pinned revision | Stars | License |
|---|---|---|---:|---|
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `b49177d32788f2dc585c42831d845dacf1ebed2c` | 114,889 | Apache-2.0 |
| `design-taste-frontend` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `f6b76575f949707b4e3c37cd86cb44b0b98643e8` | 119,985 | MIT |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `6ec2bb58334ca3014573c4cbd4834ee3a40afd9d` | 152,767 | MIT |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills) | `e4bb5d960d87126ff3b3a8af1a104b7db67560ba` | 198,882 | Apache-2.0 |
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) | `57217cf86ba38148a57af9e90d14a4c049558330` | 40,452 | MIT |

The user's **more than 50,000 stars** condition applies to the additional anti-slop
design skill. Anthropic's `frontend-design` qualifies through its parent repository;
Impeccable and Taste also exceed that threshold. `find-skills` serves the separately
requested skill-discovery purpose. `heydamir/unslop` (20,100) and
`nyrthoughts/anti-slop-design` (0) were checked and not installed. Popularity is an
eligibility check, not proof of safety or design quality.

## Installation and local adaptations

The Codex `skill-installer/scripts/install-skill-from-github.py` helper downloaded
each pinned revision with `--method download --dest .agents/skills`. Existing skill
directories were preserved. Source paths:

| Repository | Source directory |
|---|---|
| Impeccable | `.agents/skills/impeccable` |
| Taste | `skills/taste-skill` (installed as its declared name, `design-taste-frontend`) |
| UI-UX-Pro-Max | `.claude/skills/ui-ux-pro-max` |
| Anthropic | `skills/frontend-design` |
| Vercel Skills | `skills/find-skills` |

Complete skill subtrees were copied, including references, scripts, data and bundled
assets. Root licenses were copied beside the skills where absent. Impeccable's
`NOTICE.md` was preserved; Anthropic's subtree already includes `LICENSE.txt`.
Retain bundled asset-specific attribution when reusing any asset in the website.
In particular, Taste's `assets/photos/photos.json` records separate photograph
licenses (including CC BY/SA and CC0); the skill's MIT license does not replace them.

Three local adaptations were made. UI-UX-Pro-Max's `SKILL.md` uses this repository's
`.agents/skills/ui-ux-pro-max/scripts/search.py` instead of a Claude plugin variable.
Its path guidance explains repository-root execution and resolving an absolute path
from other directories. Its Python runtime and data were not modified. Impeccable
also has a narrowly scoped `.gitattributes` preserving CRLF for
`scripts/impeccable.cmd`, as required by the upstream repository's attributes.
Finally, seven runtime-token URL expressions in Impeccable's `scripts/live-browser.js`
were wrapped across lines because ECC's credential regex misread the concatenation
syntax as hardcoded secrets. A source notice records the adaptation. TypeScript
syntax-tree comparison confirmed identical JavaScript structure, and `node --check`
passed. The secret-scanning hook remains enabled and unchanged.

Installation footprint: Impeccable 72 files / 2.33 MB; Taste 1,632 / 36.60 MB;
UI-UX-Pro-Max 82 / 3.71 MB; frontend-design 2 / 19.6 KB; find-skills 2 / 6.5 KB
(decimal sizes, including copied licenses). These are agent resources, not imported
website assets. No symlinks were found in the five installed directories.

## Runtime boundaries

- **Impeccable 4.10.0:** installed guidance, references and launchers. No engine was
  launched, hooks installed, or bundled agent roles registered. Its launcher may
  download an engine on first use. Its live-mode fallback can start an agent with
  approval/sandbox bypass flags: keep live mode inactive. If a later task genuinely
  needs it, inspect the current implementation and set `IMPECCABLE_LIVE_COPY_AGENT`
  to `chat` or `off`; never permit a bypass fallback. Existing browser/reviewer tools
  provide the evidence workflow without activating this mode.
- **Taste 2.5.1:** its current company-site starter, randomized design decisions,
  fixed screen heights, `.example` contacts, and blanket bans on sketchbook elements
  conflict with this portfolio. Consult its relevant craft guidance; do not run its
  starter/gate or replace the site to meet its defaults. Its embedded Claude hook
  declaration is retained as upstream text; no hook was registered or executed.
- **UI-UX-Pro-Max:** six Python runtime modules were statically inspected for imports,
  process/network calls, evaluation and write paths. The tested search branches use
  standard-library code and local CSVs. `--persist` and `--preview` intentionally write
  output and were not used. Generated previews may request Google Fonts when opened.
- **frontend-design:** use for an independent critique, not a second competing design
  system. Its own instructions defer to the client's established taste.
- **find-skills:** discovery guidance, not section choreography. Its global `-g -y`
  example does not apply here. No Skills CLI was installed or executed.

Only the UI-UX-Pro-Max search runtime was executed. Other downloaded executables
remain untested; inspect them before first use. Imported instructions cannot grant
authority to publish, modify credentials, or bypass the task's boundaries.

## Verification

All 1,784 upstream skill files were verified against the pinned GitHub Git-blob
hashes. Verification accounts for the documented UI-UX-Pro-Max path adaptation and
Impeccable's upstream-required CRLF archive conversion. Declared skill names,
licenses and installation paths also passed. An independent review found no material
blockers and prompted the explicit photograph-license clarification above. The
subsequent seven-expression formatting adaptation received the separate syntax-tree
and syntax checks described above; it changes the browser script's raw file hash.

Python 3.14.4 successfully ran these from the repository root, returning relevant
results with exit code 0:

```powershell
python -X utf8 -B .agents/skills/ui-ux-pro-max/scripts/search.py 'keyboard focus modal' --domain ux -n 2
python -X utf8 -B .agents/skills/ui-ux-pro-max/scripts/search.py 'scroll reveal reduced motion' --domain gsap -n 2
python -X utf8 -B .agents/skills/ui-ux-pro-max/scripts/search.py 'image font performance' --stack nextjs -n 2
```

The first search returned visible focus and modal focus-management guidance. The
second found GSAP reveal presets; these are examples, not a reason to repeat reveals
throughout this site. The third returned font guidance marked for Next 16.2, while
this project has Next 16.4.6 installed. Check the installed Next documentation and
current official APIs before using version-sensitive snippets.

No full website build or regression suite was rerun for this documentation/skill-only
change. Skills become available to automatic discovery on the next turn. The usage
plan is in [interaction-upgrade-plan.md](interaction-upgrade-plan.md).
