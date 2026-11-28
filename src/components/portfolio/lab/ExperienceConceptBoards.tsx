import type { ReactNode } from "react";
import type { EducationEntry, ExperienceEntry } from "@/data";

type ConceptBoardsProps = {
  experience: ExperienceEntry[];
  education: EducationEntry[];
};

type FrameBeat = -1 | 0 | 1 | 2 | 3 | 4; // entry, four chapters, synthesis
type FrameProps = { beat: FrameBeat; experience: ExperienceEntry[]; studyStart: number };

// Storyboard checkpoints from the story-director workflow: 0/20/40/60/80/100 %.
const FRAMES: { progress: number; beat: FrameBeat }[] = [
  { progress: 0, beat: -1 },
  { progress: 20, beat: 0 },
  { progress: 40, beat: 1 },
  { progress: 60, beat: 2 },
  { progress: 80, beat: 3 },
  { progress: 100, beat: 4 },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CALENDAR_ORIGIN_YEAR = 2023;

/** "May 2025" -> months since Jan of the origin year. */
function monthIndex(label: string) {
  const [month = "", year = ""] = label.trim().split(/\s+/);
  return (Number(year) - CALENDAR_ORIGIN_YEAR) * 12 + MONTHS.indexOf(month.slice(0, 3));
}

/** "May 2025 – Dec 2025" -> [start, end) in months; end includes the final month. */
function monthRange(date: string): [number, number] {
  const [from = "", to = ""] = date.split("–");
  return [monthIndex(from), monthIndex(to) + 1];
}

function Frame({ progress, caption, children }: { progress: number; caption: string; children: ReactNode }) {
  return (
    <figure className="experience-concept-frame" data-progress={progress}>
      <svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">
        <rect className="ec-sheet" x="1" y="1" width="238" height="148" />
        {children}
      </svg>
      <figcaption>
        <span>{progress}%</span> {caption}
      </figcaption>
    </figure>
  );
}

function HeadingStub({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <text className="ec-heading" x={x} y={y + 10}>Professional</text>
      <text className="ec-heading" x={x} y={y + 21}>Experience</text>
      <path className="ec-red" d={`M${x} ${y + 25}c18-2 40-1 62-3`} />
    </g>
  );
}

/** The reading slot: the same real facts every concept must keep legible. */
function CardStub({ x, y, w, h, beat, experience, extra }: {
  x: number; y: number; w: number; h: number; beat: FrameBeat; experience: ExperienceEntry[]; extra?: string;
}) {
  const entry = beat >= 0 && beat < 4 ? experience[beat] : undefined;
  return (
    <g>
      <rect className="ec-card" x={x} y={y} width={w} height={h} />
      {entry && (
        <>
          <text className="ec-kicker" x={x + 6} y={y + 11}>{entry.id.toUpperCase()}</text>
          <text className="ec-metric" x={x + 6} y={y + 27}>{entry.metric.value}</text>
          <text className="ec-small" x={x + 6} y={y + 36}>{entry.metric.label}</text>
          <path className="ec-pencil" d={`M${x + 6} ${y + 45}h${w - 14}M${x + 6} ${y + 51}h${w - 24}`} />
          {extra && <text className="ec-small ec-small--blue" x={x + 6} y={y + h - 5}>{extra}</text>}
        </>
      )}
      {beat === -1 && (
        <>
          <text className="ec-kicker" x={x + 6} y={y + 12}>Four chapters</text>
          <path className="ec-pencil" d={`M${x + 6} ${y + 22}h${w - 14}M${x + 6} ${y + 29}h${w - 22}M${x + 6} ${y + 36}h${w - 30}`} />
        </>
      )}
      {beat === 4 && (
        <>
          <text className="ec-kicker" x={x + 6} y={y + 11}>The route so far</text>
          <text className="ec-label" x={x + 6} y={y + 24}>Reliable systems.</text>
          <text className="ec-label" x={x + 6} y={y + 34}>Trusted data.</text>
          <text className="ec-label" x={x + 6} y={y + 44}>Human outcomes.</text>
        </>
      )}
    </g>
  );
}

/* Concept A — The Route, Walked: a panoramic road the camera walks along. */

const ROUTE_CAMERA = [0, 40, 270, 490, 710, 800];
const ROUTE_POSTS = [190, 420, 640, 860];
const ROUTE_PATH = "M-10 54C70 24 130 84 210 52S350 24 430 54 570 88 650 54 790 22 870 52 1000 72 1060 42";

function RouteFrame({ beat, experience }: FrameProps) {
  const camera = ROUTE_CAMERA[beat + 1] ?? 0;
  return (
    <>
      <g transform={`translate(${-camera} 0)`}>
        <path className="ec-road-outline" d={ROUTE_PATH} />
        <path className="ec-road-fill" d={ROUTE_PATH} />
        <path className="ec-road-centre" d={ROUTE_PATH} />
        {ROUTE_POSTS.map((post, index) => {
          const state = index === beat ? "active" : index < beat ? "past" : "future";
          return (
            <g key={post} transform={`translate(${post} 0)`} data-state={state} className="ec-post">
              <path d="M0 40V14" />
              <rect x="-17" y="5" width="34" height="12" />
              <text x="0" y="14">{experience[index]?.id.toUpperCase()}</text>
            </g>
          );
        })}
        <text className="ec-note" x="910" y="30">the work continues →</text>
      </g>
      <CardStub x={10} y={80} w={112} h={62} beat={beat} experience={experience} />
      <g className="ec-minimap">
        <path className="ec-pencil" d="M140 118c20-8 40 8 60-2s20-6 28-2" />
        {[146, 168, 190, 212].map((x, index) => (
          <circle key={x} cx={x} cy={index % 2 ? 112 : 118} r="3" data-state={index === beat ? "active" : index < beat ? "past" : "future"} />
        ))}
        <text className="ec-small" x="140" y="136">route overview</text>
      </g>
    </>
  );
}

/* Concept B — One System, Redrawn: one schematic that each chapter extends. */

function layerState(layer: number, beat: FrameBeat) {
  if (beat === 4) return "ink";
  if (beat < layer) return "hidden";
  return beat === layer ? "ink" : "pencil";
}

function SchematicFrame({ beat, experience }: FrameProps) {
  const metric = (index: number) => experience[index]?.metric.value ?? "";
  return (
    <>
      <HeadingStub x={10} y={8} />
      <CardStub x={8} y={44} w={86} h={98} beat={beat} experience={experience} />
      <rect className="ec-drafting" x="100" y="8" width="132" height="134" />
      <rect className="ec-pencil" x="194" y="128" width="36" height="12" />
      <text className="ec-small" x="197" y="137">sheet 1/1</text>

      <g className="ec-layer" data-state={layerState(0, beat)}>
        <path className="ec-ink" d="M112 22h32M112 38h32M112 54h32M112 22v32M128 22v32M144 22v32" />
        {[22, 38, 54].flatMap((cy) => [112, 128, 144].map((cx) => <circle key={`${cx}-${cy}`} className="ec-node" cx={cx} cy={cy} r="2.6" />))}
        <text className="ec-annotation" x="107" y="68">{metric(0)} districts</text>
      </g>
      <g className="ec-layer" data-state={layerState(1, beat)}>
        <path className="ec-ink" d="M146 38h8M176 38h5M202 38h5" />
        <rect className="ec-ink" x="155" y="31" width="20" height="14" />
        <rect className="ec-ink" x="181" y="31" width="20" height="14" />
        <rect className="ec-ink" x="207" y="31" width="20" height="14" />
        <text className="ec-annotation" x="160" y="58">{metric(1)}</text>
      </g>
      <g className="ec-layer" data-state={layerState(2, beat)}>
        <path className="ec-ink" d="M217 45v26M162 74h62v34h-62zM168 83h36M168 91h44M168 99h30" />
        <circle className="ec-stamp" cx="216" cy="104" r="9" />
        <text className="ec-annotation" x="163" y="121">{metric(2)} records</text>
      </g>
      <g className="ec-layer" data-state={layerState(3, beat)}>
        <path className="ec-ink" d="M162 92h-10M106 80h46v34h-46z" />
        <path className="ec-wave" d="M110 104c5 0 5-12 10-12s5 16 10 16 5-20 10-20 5 10 10 10" />
        <text className="ec-annotation" x="106" y="126">{metric(3)}</text>
      </g>
    </>
  );
}

/* Concept C — The Honest Calendar: real dates on a ruled page, overlaps included. */

const CALENDAR_X = 106;
const CALENDAR_MONTH_WIDTH = 120 / 36;
const CALENDAR_CURSOR = [0, 10, 27, 30.5, 34, 36];
const calendarX = (month: number) => CALENDAR_X + month * CALENDAR_MONTH_WIDTH;

function CalendarFrame({ beat, experience, studyStart }: FrameProps) {
  const cursor = CALENDAR_CURSOR[beat + 1] ?? 0;
  const ranges = experience.map((entry) => monthRange(entry.date));
  const parallel = ranges
    .map(([start, end], index) => (start <= cursor && cursor < end ? index : -1))
    .filter((index) => index >= 0 && index !== beat);
  const extra = beat >= 0 && beat < 4 && parallel.length
    ? `+ ${parallel.map((index) => experience[index]?.id.toUpperCase()).join(", ")} in parallel`
    : undefined;

  return (
    <>
      <HeadingStub x={10} y={8} />
      <CardStub x={8} y={44} w={86} h={98} beat={beat} experience={experience} extra={extra} />
      <rect className="ec-drafting" x="100" y="8" width="132" height="134" />
      {[2023, 2024, 2025].map((year, index) => (
        <g key={year}>
          <text className="ec-small" x={calendarX(index * 12) + 13} y="20">{year}</text>
          {index > 0 && <path className="ec-pencil" d={`M${calendarX(index * 12)} 13v100`} />}
        </g>
      ))}
      <path className="ec-pencil ec-dashed" d={`M${calendarX(studyStart)} 26v84`} />
      <text className="ec-small ec-small--blue" x={calendarX(studyStart) - 22} y="122">MS CS, GWU begins</text>

      {ranges.map(([start, end], index) => {
        const y = 30 + index * 18;
        const inked = Math.min(Math.max(cursor - start, 0), end - start);
        const entry = experience[index];
        return (
          <g key={entry?.id} className="ec-bar" data-experience-id={entry?.id} data-start={start} data-end={end}>
            <text className="ec-small" x={calendarX(start)} y={y - 2}>{entry?.id.toUpperCase()}</text>
            <rect className="ec-pencil" x={calendarX(start)} y={y} width={(end - start) * CALENDAR_MONTH_WIDTH} height="8" />
            {inked > 0 && (
              <rect
                className={index === beat ? "ec-bar-active" : "ec-bar-ink"}
                x={calendarX(start)}
                y={y}
                width={inked * CALENDAR_MONTH_WIDTH}
                height="8"
              />
            )}
          </g>
        );
      })}
      {beat >= 0 && (
        <g className="ec-cursor">
          <path d={`M${calendarX(cursor)} 24v92`} />
          <path d={`M${calendarX(cursor) - 3} 23h6l-3 4z`} />
        </g>
      )}
    </>
  );
}

const CONCEPTS = [
  {
    id: "route-walked",
    letter: "A",
    name: "The Route, Walked",
    thesis: "Keep the road, but travel along it: a panoramic road crosses the stage and the camera walks from stop to stop.",
    signature: "A wide hand-drawn road with a signpost at each real stop.",
    captions: [
      "Road enters from the left; heading in the reading slot.",
      "NIC signpost; card: 708 districts modernized.",
      "Camera walks right to SNDL; TB-scale neural data.",
      "UN signpost; 100K+ records validated.",
      "HIVE signpost; real-time research dashboards.",
      "Road leaves the page; synthesis card.",
    ],
    Frame: RouteFrame,
  },
  {
    id: "system-redrawn",
    letter: "B",
    name: "One System, Redrawn",
    thesis: "The four roles read as one engineering idea that kept growing: each chapter extends a single ink schematic.",
    signature: "One drafting sheet built from the four real role diagrams; earlier layers recede to pencil.",
    captions: [
      "Blank drafting sheet with title block.",
      "Civic grid inked: 708 districts.",
      "Grid recedes to pencil; pipeline drawn: TB-scale.",
      "Ledger rows ticked and stamped: 100K+.",
      "Glucose wave on a dashboard: real-time.",
      "Whole schematic in ink: the synthesis chain.",
    ],
    Frame: SchematicFrame,
  },
  {
    id: "honest-calendar",
    letter: "C",
    name: "The Honest Calendar",
    thesis: "Chronology is evidence: show when, for how long and in parallel, on a ruled notebook calendar.",
    signature: "A red pencil cursor sweeping 2023–2025; each role bar inks as it passes.",
    captions: [
      "Ruled calendar; all four roles pencilled in.",
      "Cursor in 2023–24: NIC inked, Jan 2023 – Jun 2024.",
      "MS begins Aug 2024; SNDL, Mar – May 2025.",
      "May 2025: UN and HIVE run in parallel.",
      "HIVE continues to Dec 2025.",
      "Every bar inked; synthesis note.",
    ],
    Frame: CalendarFrame,
  },
] as const;

const RECOMMENDED = "system-redrawn";

export function ExperienceConceptBoards({ experience, education }: ConceptBoardsProps) {
  const graduate = education.find((entry) => entry.degree.startsWith("Master")) ?? education[0];
  const studyStart = graduate ? monthRange(graduate.date)[0] : 19;

  return (
    <section className="experience-concepts" aria-labelledby="experience-concepts-title">
      <header className="experience-concepts-header">
        <p className="folio-kicker">Bigger change · three concepts</p>
        <h2 id="experience-concepts-title">Three directions for the Experience story</h2>
        <p>
          Static storyboards at 0, 20, 40, 60, 80 and 100% of the section&apos;s scroll. None of these is
          built; the full write-up is in <code>docs/experience-concepts.md</code>.
        </p>
      </header>

      {CONCEPTS.map(({ id, letter, name, thesis, signature, captions, Frame: ConceptFrame }) => (
        <article className="experience-concept" data-concept={id} key={id} aria-labelledby={`concept-${id}`}>
          <div className="experience-concept-copy">
            <h3 id={`concept-${id}`}>
              <span>{letter}</span> {name}
              {id === RECOMMENDED && <em className="experience-concept-pick">Recommended</em>}
            </h3>
            <p>{thesis}</p>
            <p className="experience-concept-signature"><strong>Signature:</strong> {signature}</p>
          </div>
          <div className="experience-concept-frames">
            {FRAMES.map(({ progress, beat }, index) => (
              <Frame progress={progress} caption={captions[index] ?? ""} key={progress}>
                <ConceptFrame beat={beat} experience={experience} studyStart={studyStart} />
              </Frame>
            ))}
          </div>
        </article>
      ))}

      <aside className="experience-concepts-gate">
        <strong>B approved for the lab.</strong> A working version is at{" "}
        <a href="/lab/experience/one-system">/lab/experience/one-system</a>. The home page keeps the current
        story until you sign it off.
      </aside>
    </section>
  );
}
