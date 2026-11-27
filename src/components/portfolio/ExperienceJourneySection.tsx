"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ExperienceEntry } from "@/data";
import { ChecklistNote } from "./ChecklistNote";
import { ExperienceStoryDiagram } from "./ExperienceStoryDiagram";
import { NicExperienceCard } from "./NicExperienceCard";
import { useMotionPreference, usePrefersReducedMotion } from "./usePrefersReducedMotion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ExperienceJourneySectionProps = {
  experience: ExperienceEntry[];
  /** Lab proposals: National Informatics Centre uses the shared card and checklist note, and
   *  the route, progress strip and card eyebrows name the company and what each chapter taught. */
  experienceLab?: boolean;
};

const WIDE_STORY_QUERY = "(min-width: 1200px) and (min-height: 860px)";
const ROAD_ARTIFACT_PATH = "/assets/artifacts/experience-road/sketchbook-road-diagonal-selected.webp";

const stopIconLabels: Record<string, string> = {
  nic: "</>",
  sndl: "AI",
  un: "UN",
  hive: "H",
};

const chapterStarts = [0.1, 0.29, 0.5, 0.7];
// A chapter's card finishes arriving 0.085 after its start; a stop link lands just after that.
const CHAPTER_SETTLED = 0.09;

// Stations sit on the road's centreline, in the road's
// 1000 x 1600 viewBox units. Each margin note goes to measured empty paper: `side` is
// the note edge nearest the station; dx/dy are offsets in road widths (1 = 1000 units).
const POLISHED_STATIONS = [
  { x: 262, y: 284, note: { side: "right", dx: 0.068, dy: -0.085 } },
  { x: 242, y: 613, note: { side: "right", dx: 0.2, dy: -0.03 } },
  { x: 670, y: 894, note: { side: "left", dx: 0.24, dy: 0 } },
  { x: 747, y: 1300, note: { side: "left", dx: 0.147, dy: 0.095 } },
] as const;
// The ink runs a little past a station, then holds while that chapter is read.
const POLISHED_INK_LEAD = 70;
const POLISHED_INK_TRAVEL = 0.12;
const POLISHED_UPCOMING_STATION_OPACITY = 0.34;

function polishedInkHeight(index: number) {
  const station = POLISHED_STATIONS[index];
  return station ? station.y + POLISHED_INK_LEAD : 1600;
}

function scrollDistance() {
  return Math.min(4600, Math.max(3400, Math.round(window.innerHeight * 4.25)));
}

function observeStoryLayout(section: HTMLElement, stage: HTMLElement) {
  const siblings = Array.from(section.parentElement?.children ?? []);
  const preceding = siblings.slice(0, siblings.indexOf(section))
    .filter((element) => element.tagName === "SECTION");
  let heights = new Map(preceding.map((element) => [element, element.getBoundingClientRect().height]));
  let refreshFrame = 0;
  let observing = true;

  // Observe upstream content only: refreshing our own pin spacer must not
  // schedule another refresh. Transform-only animations do not resize these boxes.
  const sizes = new ResizeObserver((entries) => {
    if (!observing) return;
    const next = entries.map((entry) => [entry.target,
      entry.borderBoxSize[0]?.blockSize ?? entry.target.getBoundingClientRect().height,
    ] as const);
    const changed = next.some(([element, height]) => heights.get(element) !== height);
    heights = new Map([...heights, ...next]);
    if (!changed || refreshFrame) return;
    refreshFrame = requestAnimationFrame(() => {
      refreshFrame = 0;
      ScrollTrigger.refresh();
    });
  });
  preceding.forEach((element) => sizes.observe(element, { box: "border-box" }));

  // Prepare this single moving paper layer before entry, then release the hint
  // after leaving its vicinity. This avoids paying the raster cost at pin entry.
  const previousWillChange = stage.style.willChange;
  const nearby = new IntersectionObserver((entries) => {
    const entry = entries.at(-1);
    if (observing && entry) stage.style.willChange = entry.isIntersecting ? "transform" : previousWillChange;
  }, { rootMargin: "100% 0px" });
  nearby.observe(section);

  return () => {
    observing = false;
    sizes.disconnect();
    cancelAnimationFrame(refreshFrame);
    nearby.disconnect();
    stage.style.willChange = previousWillChange;
  };
}

export function ExperienceJourneySection({ experience, experienceLab = false }: ExperienceJourneySectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const roadRevealRef = useRef<SVGRectElement | null>(null);
  const roadEdgeRef = useRef<SVGRectElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const sitePreference = useMotionPreference();
  const [hasHydrated, setHasHydrated] = useState(false);
  // Server markup is the full story; the site-wide motion choice applies after hydration.
  const motionPreference = hasHydrated ? sitePreference : "system";
  const reduceMotion = hasHydrated && prefersReducedMotion;

  useEffect(() => setHasHydrated(true), []);

  // In the pinned story every card sits in the same frame, so a stop's link cannot scroll to
  // its card; scroll to just after that chapter's start on the road instead. Otherwise the
  // link's own anchor scroll brings the card into view.
  const goToPinnedChapter = (event: MouseEvent<HTMLElement>, index: number) => {
    if (sectionRef.current?.dataset.layout !== "pinned") return;
    const trigger = ScrollTrigger.getById("experience-living-systems-road");
    if (!trigger) return;
    event.preventDefault();
    const top = trigger.start + (trigger.end - trigger.start) * ((chapterStarts[index] ?? 0) + CHAPTER_SETTLED);
    const handled = !window.dispatchEvent(new CustomEvent("portfolio:scroll-to", { detail: top, cancelable: true }));
    if (!handled) window.scrollTo({ top, behavior: "auto" });
  };

  useEffect(() => {
    let correctionTimer: number | undefined;
    let refreshFrame: number | undefined;

    const refreshExperience = () => {
      if (window.location.hash !== "#experience") return;

      refreshFrame = window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        correctionTimer = window.setTimeout(() => {
          const section = sectionRef.current;
          if (!section) return;

          window.scrollTo({
            top: Math.max(0, section.getBoundingClientRect().top + window.scrollY),
            behavior: "auto",
          });
          ScrollTrigger.update();
        }, 80);
      });
    };

    refreshExperience();
    window.addEventListener("hashchange", refreshExperience);

    return () => {
      window.removeEventListener("hashchange", refreshExperience);
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      if (correctionTimer) window.clearTimeout(correctionTimer);
    };
  }, [hasHydrated, motionPreference, reduceMotion]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const roadReveal = roadRevealRef.current;
      const roadEdge = roadEdgeRef.current;
      if (!hasHydrated || !section || !stage || !roadReveal || !roadEdge) return;

      const chapters = gsap.utils.toArray<HTMLElement>(".experience-stop-callout", section);
      const chapterShells = gsap.utils.toArray<HTMLElement>(".experience-story-chapter", section);
      const chapterDetails = gsap.utils.toArray<HTMLElement>(
        ".experience-story-metric, .experience-impact, .experience-tags, .experience-takeaway",
        section,
      );
      const stations = gsap.utils.toArray<HTMLElement>(".experience-route-station", section);
      const progressItems = gsap.utils.toArray<HTMLElement>(".experience-progress-item", section);
      const synthesis = section.querySelector<HTMLElement>(".experience-synthesis");

      const clearActiveState = () => {
        chapters.forEach((chapter) => {
          chapter.dataset.active = "false";
        });
        progressItems.forEach((item) => {
          item.dataset.active = "false";
        });
        if (synthesis) synthesis.dataset.active = "false";
        section.dataset.activeChapter = "all";
      };

      section.dataset.layout = "natural";
      clearActiveState();

      if (reduceMotion) {
        gsap.set([...chapterShells, ...chapters, ...chapterDetails, ...stations, synthesis], {
          clearProps: "all",
        });
        gsap.set(roadReveal, { attr: { height: 1600 } });
        gsap.set(roadEdge, { attr: { y: 1600 } });
        return;
      }

      const media = gsap.matchMedia();

      media.add(WIDE_STORY_QUERY, () => {
        let activeChapter = "";

        const syncActiveChapter = (nextChapter: string) => {
          if (activeChapter === nextChapter) return;
          activeChapter = nextChapter;
          section.dataset.activeChapter = nextChapter;

          chapters.forEach((chapter) => {
            chapter.dataset.active = String(chapter.dataset.experienceId === nextChapter);
          });
          progressItems.forEach((item) => {
            item.dataset.active = String(item.dataset.experienceId === nextChapter);
          });
          if (synthesis) synthesis.dataset.active = String(nextChapter === "synthesis");
        };

        const syncFromProgress = (progress: number) => {
          if (progress >= 0.925) syncActiveChapter("synthesis");
          else if (progress >= 0.72) syncActiveChapter(experience[3]?.id ?? "hive");
          else if (progress >= 0.52) syncActiveChapter(experience[2]?.id ?? "un");
          else if (progress >= 0.31) syncActiveChapter(experience[1]?.id ?? "sndl");
          else syncActiveChapter(experience[0]?.id ?? "nic");
        };

        // The opening stop is already inked and each card's details travel with the card,
        // so no chapter is ever shown half-filled.
        const openingInk = polishedInkHeight(0);
        gsap.set(roadReveal, { attr: { height: openingInk } });
        gsap.set(roadEdge, { attr: { y: openingInk } });
        gsap.set(chapterShells, { opacity: 0, y: 18, scale: 0.985 });
        const openingChapter = chapterShells[0];
        const openingDetails = openingChapter?.querySelectorAll<HTMLElement>(
          ".experience-story-metric, .experience-impact, .experience-tags, .experience-takeaway",
        );
        if (openingChapter) gsap.set(openingChapter, { opacity: 1, y: 0, scale: 1 });
        gsap.set(stations, {
          opacity: POLISHED_UPCOMING_STATION_OPACITY,
          scale: 0.92,
          transformOrigin: "50% 50%",
        });
        if (stations[0]) gsap.set(stations[0], { opacity: 1, scale: 1 });
        if (synthesis) gsap.set(synthesis, { opacity: 0, y: 16 });

        section.dataset.layout = "pinned";
        syncActiveChapter(experience[0]?.id ?? "nic");

        const timeline = gsap.timeline({
          defaults: { overwrite: "auto" },
          scrollTrigger: {
            id: "experience-living-systems-road",
            trigger: section,
            start: "top top",
            end: () => `+=${scrollDistance()}`,
            scrub: 0.32,
            pin: stage,
            // Lenis keeps transform pinning in step with smooth wheel scrolling.
            // An explicit Full override under OS reduced motion has no Lenis:
            // fixed positioning prevents native compositor scroll from outrunning it.
            pinType: prefersReducedMotion ? "fixed" : "transform",
            // Lenis already synchronizes scroll updates; early pinning snaps the
            // approaching paper to the viewport before it reaches the boundary.
            anticipatePin: 0,
            invalidateOnRefresh: true,
            onEnter: () => section.classList.add("is-animating"),
            onEnterBack: () => section.classList.add("is-animating"),
            onLeave: () => section.classList.remove("is-animating"),
            onLeaveBack: () => section.classList.remove("is-animating"),
            onUpdate: ({ progress }) => syncFromProgress(progress),
          },
        });

        timeline.addLabel("intro", 0);
        // Ink travels to the next station just before its chapter opens (synthesis at 0.9).
        [...chapterStarts.slice(1), 0.9].forEach((arrival, index) => {
          const height = polishedInkHeight(index + 1);
          const travelStart = arrival - POLISHED_INK_TRAVEL;
          const travel = { duration: POLISHED_INK_TRAVEL, ease: "sine.inOut" };
          timeline.to(roadReveal, { attr: { height }, ...travel }, travelStart);
          timeline.to(roadEdge, { attr: { y: height }, ...travel }, travelStart);
        });

        chapterShells.forEach((chapter, index) => {
          const start = chapterStarts[index] ?? 0.1 + index * 0.19;
          const station = stations[index];

          timeline.addLabel(experience[index]?.id ?? `chapter-${index + 1}`, start);
          if (index > 0) {
            timeline.to(chapterShells[index - 1], { opacity: 0, y: -12, duration: 0.06, ease: "power2.in" }, start - 0.035);
          }
          timeline.to(chapter, { opacity: 1, y: 0, scale: 1, duration: 0.085, ease: "power3.out" }, start);
          if (station) {
            timeline.to(station, { opacity: 1, scale: 1, duration: 0.07, ease: "power2.out" }, start);
          }
        });

        timeline.addLabel("synthesis", 0.91);
        if (chapterShells.at(-1)) {
          timeline.to(chapterShells.at(-1)!, { opacity: 0, y: -12, duration: 0.06, ease: "power2.in" }, 0.9);
        }
        if (synthesis) {
          timeline.to(synthesis, { opacity: 1, y: 0, duration: 0.08, ease: "power3.out" }, 0.92);
        }
        timeline.to({}, { duration: 0.02 }, 0.98);

        const stopObservingLayout = observeStoryLayout(section, stage);

        return () => {
          stopObservingLayout();
          timeline.kill();
          section.classList.remove("is-animating");
          section.dataset.layout = "natural";
          clearActiveState();
        };
      });

      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [hasHydrated, reduceMotion, prefersReducedMotion], revertOnUpdate: true },
  );

  return (
    <section
      id="experience"
      className="scene experience-journey-section"
      aria-labelledby="experience-title"
      data-reduced-motion={reduceMotion ? "true" : "false"}
      data-motion-preference={motionPreference}
      data-layout="natural"
      data-active-chapter="all"
      data-hydrated={hasHydrated ? "true" : "false"}
      ref={sectionRef}
    >
      <div className="experience-journey-stage" ref={stageRef}>
        <div className="experience-story-layout">
          <header className="experience-journey-heading">
            <p className="experience-story-overline folio-kicker">04 / Field experience</p>
            <h2 id="experience-title" className="section-kicker">
              Professional Experience
            </h2>
            <p>
              Four chapters in building software people can rely on. From public infrastructure
              to research tools, each stop taught me something worth carrying forward.
            </p>
          </header>

          <ol className="experience-progress" aria-hidden="true">
            {experience.map((entry, index) => (
              <li className="experience-progress-item" data-experience-id={entry.id} data-active="false" key={entry.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {experienceLab ? entry.lesson : entry.chapter}
              </li>
            ))}
          </ol>

          {/* In the lab the stops are links, so only the drawing and its captions stay hidden. */}
          <div className="experience-road-scene" aria-hidden={experienceLab ? undefined : true}>
            <p className="experience-route-caption" aria-hidden="true">A route through real work</p>
            <p className="experience-route-invitation" aria-hidden="true">Follow the ink. Find the story.</p>
            <div className="experience-road-track">
              <svg className="experience-road" viewBox="0 0 1000 1600" focusable="false" aria-hidden="true">
                <defs>
                  <linearGradient id="experience-road-edge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="white" />
                    <stop offset="0.45" stopColor="#b8b8b8" />
                    <stop offset="1" stopColor="black" />
                  </linearGradient>
                  <mask
                    id="experience-road-artifact-mask"
                    className="experience-road-mask"
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="1000"
                    height="1600"
                  >
                    <rect x="0" y="0" width="1000" height="1600" fill="black" />
                    <rect
                      ref={roadRevealRef}
                      className="experience-road-reveal-window"
                      x="0"
                      y="0"
                      width="1000"
                      height="1600"
                      fill="white"
                    />
                    <rect
                      ref={roadEdgeRef}
                      x="0"
                      y="1600"
                      width="1000"
                      height="140"
                      fill="url(#experience-road-edge)"
                    />
                    <use href="#experience-road-paper-fades" />
                  </mask>
                      {/* The artwork's cut edges fade into the paper instead of ending in a hard line. */}
                      <linearGradient id="experience-road-fade-x" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0" stopColor="black" />
                        <stop offset="0.09" stopColor="black" stopOpacity="0" />
                        <stop offset="0.91" stopColor="black" stopOpacity="0" />
                        <stop offset="1" stopColor="black" />
                      </linearGradient>
                      <linearGradient id="experience-road-fade-y" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="black" stopOpacity="0" />
                        <stop offset="0.9" stopColor="black" stopOpacity="0" />
                        <stop offset="0.97" stopColor="black" />
                      </linearGradient>
                      <g id="experience-road-paper-fades">
                        <rect x="0" y="0" width="1000" height="1600" fill="url(#experience-road-fade-x)" />
                        <rect x="0" y="0" width="1000" height="1600" fill="url(#experience-road-fade-y)" />
                      </g>
                      <mask
                        id="experience-road-ghost-mask"
                        className="experience-road-mask"
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="1000"
                        height="1600"
                      >
                        <rect x="0" y="0" width="1000" height="1600" fill="white" />
                        <use href="#experience-road-paper-fades" />
                      </mask>
                </defs>
                {/* Pencil underdrawing of the whole route; the ink reveal travels over it. */}
                  <image
                    className="experience-road-artifact experience-road-artifact--ghost"
                    href={ROAD_ARTIFACT_PATH}
                    x="0"
                    y="0"
                    width="1000"
                    height="1600"
                    preserveAspectRatio="xMidYMid meet"
                    mask="url(#experience-road-ghost-mask)"
                  />
                <image
                  className="experience-road-artifact experience-road-artifact--draw"
                  href={ROAD_ARTIFACT_PATH}
                  x="0"
                  y="0"
                  width="1000"
                  height="1600"
                  preserveAspectRatio="xMidYMid meet"
                  mask="url(#experience-road-artifact-mask)"
                />
              </svg>

              <div className="experience-route-stations">
                {experience.map((entry, index) => {
                  const polishedStation = POLISHED_STATIONS[index];
                  // Lab: each stop is a link to its chapter card (works without JavaScript).
                  const Station = experienceLab ? "a" : "span";
                  const stationLink = experienceLab
                    ? {
                        href: `#chapter-${entry.id}`,
                        "aria-label": `Chapter ${String(index + 1).padStart(2, "0")}: ${entry.company}, ${entry.date}`,
                        onClick: (event: MouseEvent<HTMLElement>) => goToPinnedChapter(event, index),
                      }
                    : {};
                  return (
                    <Station
                      className={`experience-route-station experience-route-station--${entry.id}`}
                      data-experience-id={entry.id}
                      key={entry.id}
                      style={polishedStation
                        ? { left: `${polishedStation.x / 10}%`, top: `${polishedStation.y / 16}%` }
                        : undefined}
                      {...stationLink}
                    >
                      <span className="experience-route-station-mark">{stopIconLabels[entry.id] ?? index + 1}</span>
                      <span className="experience-route-station-number">{String(index + 1).padStart(2, "0")}</span>
                      {polishedStation && (
                        <span
                          className="experience-route-station-note"
                          data-side={polishedStation.note.side}
                          style={{
                            "--note-dx": polishedStation.note.dx,
                            "--note-dy": polishedStation.note.dy,
                          } as CSSProperties}
                        >
                          <span>{experienceLab ? entry.company : entry.chapter}</span>
                          {entry.date}
                        </span>
                      )}
                    </Station>
                  );
                })}
              </div>
            </div>
          </div>

          <ol className="experience-story-list">
            {experience.map((entry, index) => (
              <li
                className={`experience-story-chapter${entry.id === "nic" ? " experience-story-chapter--nic" : ""}`}
                id={experienceLab ? `chapter-${entry.id}` : undefined}
                key={entry.id}
              >
                {entry.id === "nic" && !experienceLab ? (
                  <NicExperienceCard entry={entry} index={index} />
                ) : (
                  <article
                    className="experience-stop-callout experience-story-card"
                    data-experience-id={entry.id}
                    data-active="false"
                  >
                    <div className="experience-story-card-head">
                      <div>
                        <p className="experience-stop-eyebrow">
                          Chapter {String(index + 1).padStart(2, "0")}{experienceLab ? null : ` · ${entry.chapter}`}
                        </p>
                        <span className="experience-date">{entry.date}</span>
                        <h3>{entry.role}</h3>
                        <p className="experience-company">{entry.company}</p>
                      </div>
                      {entry.keyImpacts ? (
                        <ChecklistNote
                          className="experience-key-impact"
                          cardClassName="experience-key-impact__card"
                          baseRotate="3deg"
                          pinColor="green"
                          Heading="h4"
                          title="Key impact"
                          titleId={`key-impact-${entry.id}`}
                          listLabel={`Key impact at ${entry.company}`}
                          items={entry.keyImpacts}
                        />
                      ) : (
                        <ExperienceStoryDiagram visual={entry.storyVisual} />
                      )}
                    </div>

                    <div className="experience-story-metric">
                      <strong>{entry.metric.value}</strong>
                      <span>{entry.metric.label}</span>
                    </div>
                    <p className="experience-impact">{entry.impact}</p>
                    <ul className="experience-tags" aria-label="Technologies and methods">
                      {entry.tags.map((tag) => (
                        <li className="experience-tag" key={tag}>
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <p className="experience-takeaway">{entry.takeaway}</p>
                  </article>
                )}
              </li>
            ))}
          </ol>

          <aside className="experience-synthesis" data-active="false" aria-label="Experience story synthesis">
            <p className="experience-stop-eyebrow">The route so far</p>
            <h3>Reliable systems. Trusted data. Human outcomes.</h3>
            <p>
              Public systems → reliable infrastructure → trusted data → human-centered research tooling.
            </p>
            <span>The work continues. So does the learning.</span>
          </aside>
        </div>
      </div>
    </section>
  );
}
