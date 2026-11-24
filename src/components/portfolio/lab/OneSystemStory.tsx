"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ExperienceEntry } from "@/data";
import { usePrefersReducedMotion } from "../usePrefersReducedMotion";
import { OneSystemSchematic, PENCIL_OPACITY, describeSchematic, layerState } from "./OneSystemSchematic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* Concept B, "One System, Redrawn" (lab only). Ownership: GSAP owns the pin, scroll
   progress, stroke drawing and every opacity/transform below; CSS only colours a layer
   from its data-state. Natural flow, reduced motion and no-JS show the same story as
   a document: each chapter beside its state of the sheet, then the finished sheet. */

// Same pin query, travel and chapter thresholds as the home story.
const PIN_QUERY = "(min-width: 1200px) and (min-height: 860px)";
const CHAPTER_STARTS = [0, 0.29, 0.5, 0.7];
const SYNTHESIS_START = 0.91;
const DRAW = 0.09;

function scrollDistance() {
  return Math.min(4600, Math.max(3400, Math.round(window.innerHeight * 4.25)));
}

/** 0–3 the chapter being read, 4 the synthesis; switches just after each card swap. */
function beatAt(progress: number) {
  if (progress >= 0.925) return 4;
  if (progress >= 0.72) return 3;
  if (progress >= 0.52) return 2;
  if (progress >= 0.31) return 1;
  return 0;
}

type OneSystemStoryProps = {
  experience: ExperienceEntry[];
};

export function OneSystemStory({ experience }: OneSystemStoryProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = usePrefersReducedMotion();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => setHydrated(true), []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      const sheet = section?.querySelector<SVGSVGElement>(".one-system-sheet svg");
      if (!hydrated || !section || !stage || !sheet) return;

      const cards = gsap.utils.toArray<HTMLElement>(".one-system-chapter", section);
      const progressItems = gsap.utils.toArray<HTMLElement>(".one-system-progress-item", section);
      const synthesis = section.querySelector<HTMLElement>(".one-system-synthesis");
      const layers = gsap.utils.toArray<SVGGElement>(".os-layer[data-experience-id]", sheet);
      const notes = sheet.querySelector<SVGGElement>(".os-layer--synthesis");

      const showBeat = (beat: number) => {
        section.dataset.activeChapter = beat >= 4 ? "synthesis" : experience[beat]?.id ?? "all";
        progressItems.forEach((item, index) => {
          item.dataset.active = String(index === beat);
        });
        layers.forEach((layer, index) => {
          layer.dataset.state = layerState(index, beat);
        });
        if (notes) notes.dataset.state = beat >= 4 ? "ink" : "hidden";
      };
      const showDocument = () => {
        showBeat(4);
        section.dataset.activeChapter = "all";
        progressItems.forEach((item) => {
          item.dataset.active = "false";
        });
        section.dataset.layout = "natural";
      };

      showDocument();
      if (reduceMotion) return;

      const media = gsap.matchMedia();
      media.add(PIN_QUERY, () => {
        let beat = -1;
        const syncBeat = (progress: number) => {
          const next = beatAt(progress);
          if (next === beat) return;
          beat = next;
          showBeat(next);
        };

        // A blank sheet with its title block; the first card is already complete.
        // A gap longer than the path, so round caps leave no dot at either end.
        gsap.set(sheet.querySelectorAll(".os-draw"), { strokeDasharray: "1 2", strokeDashoffset: 1 });
        gsap.set(sheet.querySelectorAll(".os-fade"), { opacity: 0 });
        gsap.set(cards, { opacity: 0, y: 18 });
        if (cards[0]) gsap.set(cards[0], { opacity: 1, y: 0 });
        if (synthesis) gsap.set(synthesis, { opacity: 0, y: 16 });
        section.dataset.layout = "pinned";
        syncBeat(0);

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            id: "experience-one-system",
            trigger: section,
            start: "top top",
            end: () => `+=${scrollDistance()}`,
            scrub: 0.32,
            pin: stage,
            pinType: "transform",
            anticipatePin: 0,
            invalidateOnRefresh: true,
            onUpdate: ({ progress }) => syncBeat(progress),
          },
        });

        layers.forEach((layer, index) => {
          const start = CHAPTER_STARTS[index] ?? 0;
          const drawAt = start + (index === 0 ? 0.03 : 0.012);
          const strokes = layer.querySelectorAll(".os-draw");
          // Strokes are ruled in order: the link from the previous part first.
          timeline.to(strokes, {
            strokeDashoffset: 0,
            duration: DRAW * 0.55,
            stagger: (DRAW * 0.45) / Math.max(1, strokes.length - 1),
          }, drawAt);
          timeline.to(layer.querySelectorAll(".os-fade"), { opacity: 1, duration: 0.03 }, drawAt + DRAW * 0.6);
          if (index === 0) return;
          timeline.to(layers[index - 1]!, { opacity: PENCIL_OPACITY, duration: 0.05, ease: "power1.inOut" }, start);
          timeline.to(cards[index - 1]!, { opacity: 0, y: -12, duration: 0.06, ease: "power2.in" }, start - 0.035);
          if (cards[index]) timeline.to(cards[index], { opacity: 1, y: 0, duration: 0.085, ease: "power3.out" }, start);
        });

        // Focal moment: every part returns to ink, then one red-pencil line closes
        // around the whole drawing and the notes are written.
        const lastCard = cards.at(-1);
        if (lastCard) timeline.to(lastCard, { opacity: 0, y: -12, duration: 0.06, ease: "power2.in" }, SYNTHESIS_START - 0.01);
        timeline.to(layers.slice(0, -1), { opacity: 1, duration: 0.03, stagger: 0.008 }, SYNTHESIS_START);
        if (notes) {
          timeline.to(notes.querySelectorAll(".os-draw"), { strokeDashoffset: 0, duration: 0.04 }, SYNTHESIS_START + 0.02);
          timeline.to(notes.querySelectorAll(".os-fade"), { opacity: 1, duration: 0.03 }, SYNTHESIS_START + 0.04);
        }
        if (synthesis) timeline.to(synthesis, { opacity: 1, y: 0, duration: 0.06, ease: "power3.out" }, SYNTHESIS_START + 0.01);
        timeline.to({}, { duration: 0.02 }, 0.98);

        // matchMedia reverts the sets, tweens and pin; this restores the document state.
        return showDocument;
      });

      return () => media.revert();
    },
    { scope: sectionRef, dependencies: [hydrated, reduceMotion], revertOnUpdate: true },
  );

  return (
    <section
      id="one-system"
      className="one-system"
      aria-labelledby="one-system-title"
      data-layout="natural"
      data-active-chapter="all"
      data-reduced-motion={String(reduceMotion)}
      data-hydrated={String(hydrated)}
      ref={sectionRef}
    >
      <div className="one-system-stage" ref={stageRef}>
        <div className="one-system-layout">
          <header className="one-system-heading">
            <p className="folio-kicker">Field experience · one sheet</p>
            <h2 id="one-system-title">Professional Experience</h2>
            <p>
              Four chapters in building software people can rely on, drawn as one system. Each role adds
              its part to the same sheet; earlier work stays on the page in pencil.
            </p>
          </header>

          <ol className="one-system-progress" aria-hidden="true">
            {experience.map((entry, index) => (
              <li className="one-system-progress-item" data-active="false" key={entry.id}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {entry.chapter}
              </li>
            ))}
          </ol>

          <ol className="one-system-chapters">
            {experience.map((entry, index) => (
              <li className="one-system-chapter" data-experience-id={entry.id} key={entry.id}>
                <article className="one-system-card" aria-labelledby={`one-system-${entry.id}`}>
                  <p className="folio-kicker">
                    Chapter {String(index + 1).padStart(2, "0")} · {entry.chapter}
                  </p>
                  <p className="one-system-date">{entry.date}</p>
                  <h3 id={`one-system-${entry.id}`}>{entry.role}</h3>
                  <p className="one-system-company">{entry.company}</p>
                  <p className="one-system-metric">
                    <strong>{entry.metric.value}</strong> <span>{entry.metric.label}</span>
                  </p>
                  <p className="one-system-impact">{entry.impact}</p>
                  <ul className="one-system-tags" aria-label="Technologies and methods">
                    {entry.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <p className="one-system-takeaway">
                    <span>Field note</span> {entry.takeaway}
                  </p>
                </article>
                {/* The sheet as this chapter leaves it; the card above carries the same facts. */}
                <div className="one-system-step">
                  <OneSystemSchematic experience={experience} beat={index} detail />
                </div>
              </li>
            ))}
          </ol>

          <aside className="one-system-synthesis" aria-label="Experience story synthesis">
            <p className="folio-kicker">The sheet so far</p>
            <h3>Reliable systems. Trusted data. Human outcomes.</h3>
            <p>Public systems → reliable infrastructure → trusted data → human-centered research tooling.</p>
            <span>The work continues. So does the learning.</span>
          </aside>

          <figure className="one-system-sheet">
            <OneSystemSchematic experience={experience} />
            <figcaption className="one-system-sr">{describeSchematic(experience)}</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
