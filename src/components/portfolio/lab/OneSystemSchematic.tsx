import type { ReactNode } from "react";
import type { ExperienceEntry, ExperienceStoryVisual } from "@/data";

/* Concept B's drafting sheet (600 x 800 units): one schematic that each role extends.
   Every role is one layer: ruled strokes (`.os-draw`, drawable with a dash offset
   because each has pathLength 1) plus its labels (`.os-fade`), including its row in
   the title block. The current layer is ink; earlier layers recede to pencil. */

export type LayerState = "ink" | "pencil" | "hidden";

/** Opacity of a layer that has receded to pencil. Keep in step with one-system.css. */
export const PENCIL_OPACITY = 0.34;

/** beat: 0–3 is a chapter, 4 the synthesis (everything in ink). */
export function layerState(index: number, beat: number): LayerState {
  if (beat >= 4 || index === beat) return "ink";
  return index < beat ? "pencil" : "hidden";
}

type LayerArt = {
  /** Where the chapter label and the metric annotation sit. */
  label: [number, number];
  metric: [number, number];
  /** Drawn in order. The first stroke of a later layer leaves the layer before it. */
  draw: { d: string; tone?: "red" | "green" }[];
  marks?: ReactNode;
  /** Text equivalent of the drawing, for the figure caption. */
  describe: string;
};

const ART: Record<ExperienceStoryVisual, LayerArt> = {
  "civic-grid": {
    label: [64, 76],
    metric: [84, 284],
    draw: [
      { d: "M84 100h140M84 170h140M84 240h140" },
      { d: "M84 100v140M154 100v140M224 100v140" },
    ],
    marks: [100, 170, 240].flatMap((cy) =>
      [84, 154, 224].map((cx) => <circle className="os-node" cx={cx} cy={cy} r="7" key={`${cx}-${cy}`} />),
    ),
    describe: "a grid of district nodes",
  },
  "neural-pipeline": {
    label: [286, 128],
    metric: [286, 236],
    draw: [
      { d: "M231 170h55" },
      { d: "M286 146h64v48h-64zM380 146h64v48h-64zM474 146h64v48h-64z" },
      { d: "M350 170h30M444 170h30M372 163l8 7-8 7M466 163l8 7-8 7" },
    ],
    marks: (
      <>
        <path className="os-pencil-mark" d="M298 160h32M298 170h40M298 180h24" />
        <circle className="os-node" cx="412" cy="170" r="7" />
        <circle className="os-node" cx="506" cy="170" r="7" />
      </>
    ),
    describe: "a three-stage data pipeline drawn out from the grid",
  },
  "validation-ledger": {
    label: [340, 338],
    metric: [340, 548],
    draw: [
      { d: "M506 194v156" },
      { d: "M340 350h200v150H340zM340 376h200M356 404h112M356 432h128M356 460h96" },
      { d: "M500 400l5 5 10-11M500 428l5 5 10-11M500 456l5 5 10-11", tone: "green" },
      { d: "M548 494a28 28 0 1 1-56 0a28 28 0 1 1 56 0M506 494l9 9 17-20", tone: "red" },
    ],
    describe: "a ledger whose rows are ticked and stamped",
  },
  "glucose-wave": {
    label: [64, 338],
    metric: [64, 548],
    draw: [
      { d: "M340 424h-40" },
      { d: "M64 350h236v150H64zM64 374h236M84 392v92h200" },
      { d: "M90 452c14 0 14-34 28-34s14 52 28 52 14-64 29-64 14 44 28 44 14-22 30-22 14 10 25 10", tone: "red" },
    ],
    marks: <circle className="os-dot-red" cx="258" cy="438" r="5" />,
    describe: "a glucose wave on a dashboard",
  },
};

// The owner's synthesis wording, set as the sheet's notes.
export const SYNTHESIS_CHAIN = "Public systems → reliable infrastructure → trusted data → human-centered research tooling.";
const CHAIN_LINES = ["Public systems →", "reliable infrastructure →", "trusted data →", "human-centered research", "tooling."];

// A loose red-pencil line closing around all four parts: the synthesis.
const ENCLOSURE =
  "M74 54c140-6 330-6 466-1 16 1 20 12 20 30 1 150-2 320 1 470 0 18-8 26-26 26-150 3-320 4-462-1-18-1-28-9-28-28-2-150 1-310-1-452 0-30 14-42 40-45";

// Faint blue drafting grid over the drawing area, one stroke.
const GRID = [
  ...Array.from({ length: 23 }, (_, row) => `M28 ${52 + row * 24}h544`),
  ...Array.from({ length: 22 }, (_, column) => `M${52 + column * 24} 28v572`),
].join("");

const REVISION_BASELINES = [681, 708.5, 736, 763.5];
// Drawing area only: each chapter's state of the sheet in natural flow.
const DETAIL_VIEWBOX = "40 52 520 528";

export function describeSchematic(experience: ExperienceEntry[]) {
  const layers = experience.map((entry, index) =>
    `${index + 1}, ${entry.chapter}: ${ART[entry.storyVisual].describe}, annotated ${entry.metric.value} ${entry.metric.label}.`,
  );
  return `One drafting sheet, drawn in ${experience.length} layers. ${layers.join(" ")} Notes: ${SYNTHESIS_CHAIN}`;
}

type OneSystemSchematicProps = {
  experience: ExperienceEntry[];
  /** Static state to draw; the default is the finished sheet. */
  beat?: number;
  /** Crop to the drawing area, for the per-chapter figures in natural flow. */
  detail?: boolean;
};

export function OneSystemSchematic({ experience, beat = 4, detail = false }: OneSystemSchematicProps) {
  return (
    <svg
      className={`os-schematic${detail ? " os-schematic--detail" : ""}`}
      viewBox={detail ? DETAIL_VIEWBOX : "0 0 600 800"}
      aria-hidden="true"
      focusable="false"
    >
      <path className="os-grid" d={GRID} />
      <path className="os-frame" d="M28 28h544v744H28z" />
      <path
        className="os-rule"
        d="M164 20v8M300 20v8M436 20v8M164 772v8M300 772v8M436 772v8M20 214h8M20 400h8M20 586h8M572 214h8M572 400h8M572 586h8"
      />

      {/* Title block and the empty revision table: the sheet before any chapter. */}
      <path className="os-frame" d="M28 600h544M232 600v172M232 640h340" />
      <path className="os-rule" d="M232 662h340M232 689.5h340M232 717h340M232 744.5h340M268 640v132" />
      <text className="os-title" x="248" y="628">Professional Experience</text>
      <text className="os-small" x="556" y="628" textAnchor="end">sheet 1 of 1</text>
      <text className="os-head" x="246" y="656">No.</text>
      <text className="os-head" x="282" y="656">Chapter</text>
      <text className="os-head" x="556" y="656" textAnchor="end">Dates</text>
      <text className="os-head" x="44" y="626">Notes</text>

      {experience.map((entry, index) => {
        const art = ART[entry.storyVisual];
        const number = String(index + 1).padStart(2, "0");
        const revision = REVISION_BASELINES[index] ?? 0;
        return (
          <g className="os-layer" data-experience-id={entry.id} data-state={layerState(index, beat)} key={entry.id}>
            {art.draw.map(({ d, tone }) => (
              <path className={`os-draw${tone ? ` os-${tone}` : ""}`} d={d} pathLength={1} key={d} />
            ))}
            <g className="os-fade">
              {art.marks}
              <text className="os-label" x={art.label[0]} y={art.label[1]}>{number} · {entry.chapter}</text>
              <text className="os-metric" x={art.metric[0]} y={art.metric[1]}>{entry.metric.value}</text>
              <text className="os-metric-label" x={art.metric[0]} y={art.metric[1] + 20}>{entry.metric.label}</text>
              <text className="os-rev" x="246" y={revision}>{number}</text>
              <text className="os-rev" x="282" y={revision}>{entry.chapter}</text>
              <text className="os-rev" x="556" y={revision} textAnchor="end">{entry.date}</text>
            </g>
          </g>
        );
      })}

      <g className="os-layer os-layer--synthesis" data-state={beat >= 4 ? "ink" : "hidden"}>
        <path className="os-draw os-red os-enclosure" d={ENCLOSURE} pathLength={1} />
        <g className="os-fade">
          {CHAIN_LINES.map((line, index) => (
            <text className="os-chain" x="44" y={652 + index * 23} key={line}>{line}</text>
          ))}
        </g>
      </g>
    </svg>
  );
}
