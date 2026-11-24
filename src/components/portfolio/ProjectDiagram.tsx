import type { Project } from "@/data";
import { ProjectSketch, type SketchStep } from "./ProjectSketch";

const captions: Record<Project["sketch"], string> = {
  observability: "A small service. The whole operating picture.",
  "case-graph": "From rows of information to relationships worth exploring.",
  medical: "Find the source. Bring the context. Then answer.",
  recommendation: "A clearer path through New York City listings.",
  pipeline: "Keep the data moving. Keep the work visible.",
};

const descriptions: Record<Project["sketch"], string> = {
  observability: "System sketch: a request reaches the Flask API, which reads and writes Postgres. Metrics and runbooks support operating the service.",
  "case-graph": "System sketch: source rows become connected evidence linking cases, organizations, and entities in a knowledge graph.",
  medical: "System sketch: documents supply retrieved context for an answer. The answer is traced back to its source documents.",
  recommendation: "System sketch: NYC listings pass through a filter to support exploration and comparison.",
  pipeline: "System sketch: neural data is configured in a job wizard, processed by a sorting worker, and followed on the dashboard at every stage.",
};

const sketchSteps: Record<Project["sketch"], readonly SketchStep[]> = {
  observability: [
    { label: "A request reaches the Flask API.", path: "M73 114Q137 88 207 104", points: [[73, 114], [122, 103], [156, 103], [207, 104]], focus: [207, 104, 38] },
    { label: "The service reads and writes Postgres.", path: "M207 104H339", points: [[207, 104], [254, 104], [300, 104], [339, 104]], focus: [339, 106, 33] },
    { label: "Metrics make the request visible.", path: "M71 142V182H179", points: [[71, 142], [71, 182], [126, 182], [179, 182]], focus: [179, 193, 30] },
    { label: "Runbooks support the operator's next step.", path: "M207 143V181H335", points: [[207, 143], [207, 181], [295, 181], [335, 181]], focus: [335, 192, 28] },
  ],
  "case-graph": [
    { label: "Source rows become connected records.", path: "M64 122Q128 95 214 120", points: [[64, 122], [104, 122], [155, 115], [214, 120]], focus: [214, 120, 28] },
    { label: "Organizations gain a place in the graph.", path: "M214 120L191 53", points: [[214, 120], [207, 99], [198, 74], [191, 53]], focus: [191, 53, 22] },
    { label: "Relationships connect the case records.", path: "M191 53L214 120 283 61", points: [[191, 53], [214, 120], [250, 89], [283, 61]], focus: [283, 61, 22] },
    { label: "Follow a connection to explore the evidence.", path: "M283 61L214 120 327 123", points: [[283, 61], [214, 120], [272, 122], [327, 123]], focus: [327, 123, 23] },
  ],
  medical: [
    { label: "Start with the source documents.", path: "M69 120H150L198 97", points: [[69, 120], [116, 120], [150, 120], [198, 97]], focus: [198, 97, 26] },
    { label: "Retrieve information and assemble context.", path: "M198 97V144", points: [[198, 97], [198, 112], [198, 128], [198, 144]], focus: [198, 144, 27] },
    { label: "Use that context to support an answer.", path: "M198 144L252 120H335", points: [[198, 144], [252, 120], [285, 120], [335, 120]], focus: [335, 121, 33] },
    { label: "Trace the answer back to its source.", path: "M335 143L200 170V212H72V181", points: [[335, 143], [200, 170], [200, 212], [72, 212], [72, 181]], focus: [69, 120, 34] },
  ],
  recommendation: [
    { label: "Start with New York City listings.", path: "M69 120H193", points: [[69, 120], [117, 120], [147, 120], [193, 120]], focus: [193, 120, 32] },
    { label: "Filter the set into useful options.", path: "M193 120H264L322 88", points: [[193, 120], [235, 120], [264, 120], [322, 88]], focus: [322, 88, 31] },
    { label: "Explore and compare the resulting choices.", path: "M322 88V202", points: [[322, 88], [322, 126], [322, 164], [322, 202]], focus: [322, 202, 31] },
  ],
  pipeline: [
    { label: "A neural recording is configured in the job wizard.", path: "M69 122H183", points: [[69, 122], [115, 122], [144, 122], [183, 122]], focus: [183, 122, 32] },
    { label: "The configured job is handed to the sorting worker.", path: "M183 122H252V83H322", points: [[183, 122], [224, 122], [252, 122], [252, 83], [322, 83]], focus: [322, 83, 28] },
    { label: "The dashboard and job history keep every stage visible.", path: "M183 174V215H314V194", points: [[183, 174], [183, 215], [252, 215], [314, 215], [314, 194]], focus: [322, 166, 29] },
  ],
};

function ObservabilityDiagram() {
  return <>
    <path className="diagram-wash" d="M22 63Q101 39 158 68T312 54Q357 49 380 73L377 157Q304 169 222 152T24 161Z" />
    <g className="diagram-ink">
      <path d="M30 72L117 74 116 139 28 137Z M30 89L116 90 M39 81h1m7 0h1m7 0h1" />
      <path d="M49 106l-9 8 9 8m43-16 9 8-9 8m-25-21-9 23" />
      <path d="M163 69L251 72 249 140 162 138Z M174 86h23m-23 12h58m-58 12h43" />
      <path d="M306 82c0-18 66-18 66 0v46c0 19-66 19-66 0Z M306 82c0 18 66 18 66 0m-66 23c0 18 66 18 66 0" />
      <path className="diagram-link" d="M120 103q18-5 36 0m-7-6 7 6-7 5 M254 102h46m-8-6 8 6-8 6" />
      <path className="diagram-observe" d="M207 143v38h88m-8-6 8 6-8 6 M71 142v40h55" />
      <path d="M131 166l98-1 1 56-101-1Z M143 207l13-10 10 5 11-17 12 7 12-9 16 3" />
      <path d="M306 166l56-1 1 55-58 1Z M320 195l8 8 20-23" />
    </g>
    <g className="diagram-label"><text x="73" y="57">request</text><text x="207" y="56">Flask API</text><text x="339" y="57">Postgres</text><text x="179" y="243">metrics</text><text x="335" y="243">runbooks</text></g>
    <path className="diagram-pencil" d="M143 250q35 5 75-2" />
    <text className="diagram-note" x="48" y="213" transform="rotate(-8 48 213)">observe</text>
  </>;
}

function CaseGraphDiagram() {
  return <>
    <path className="diagram-wash" d="M160 26q91-21 171 16l45 89-51 89-130 15-62-98Z" />
    <g className="diagram-ink">
      <path d="M24 81l63-4 8 89-65 5Z M33 72l63-1 4 85 M42 65l62 4-1 80 M38 98l38-2m-37 17 39-3m-37 18 25-2m-24 17 37-3" />
      <path className="diagram-link" d="M104 122q24-20 48-7m-9-9 10 9-12 3" />
      <path className="diagram-observe" d="M214 116 190 53m28 66 63-57m-61 63 104-2m-106 3 61 66m-69-67-28 80m28-78-54 36" />
      <path d="M191 35c25 1 24 35 1 37-23 0-25-37-1-37Z M283 43c24 0 26 36 0 37-25-2-26-35 0-37Z M327 105c25-1 27 35 0 36-24-1-25-34 0-36Z M278 176c23-1 26 33 2 36-24 1-27-34-2-36Z M181 188c23-1 24 32 1 34-23 0-26-33-1-34Z M155 146c22-2 23 31 1 32-23 0-24-32-1-32Z" />
      <path className="diagram-center" d="M214 96c33-2 38 46 3 50-34 2-37-45-3-50Z" />
      <path d="M205 112h17m-17 8h17m-17 8h11" />
    </g>
    <g className="diagram-label"><text x="64" y="199">source rows</text><text x="192" y="26">organizations</text><text x="286" y="29">cases</text><text x="338" y="159">entities</text><text x="266" y="246">connected evidence</text></g>
    <path className="diagram-pencil" d="M219 252q49 8 103-3" />
  </>;
}

function MedicalDiagram() {
  return <>
    <path className="diagram-wash" d="M24 77q74-23 156-12t189 3l9 106-147-7-199 12Z" />
    <g className="diagram-ink">
      <path d="M30 67l63 2 16 16-3 89-78-2Z M93 69l-2 20 17-3 M42 105h48m-48 14h38m-38 14h46m-46 14h28" />
      <path className="diagram-link" d="M116 120h34m-8-6 8 6-8 6 M252 120h33m-8-6 8 6-8 6" />
      <path d="M161 80l75 2 1 33-78-1Z M158 127l78-1 2 34-78 2Z" />
      <path d="M298 76l71 2 1 89-16-1-10 13-1-12-48-1Z M307 94h52m-52 12h40m-40 12h49" />
      <path className="diagram-observe" d="M308 143l6 6 11-13m9 6 5 6 12-13 M200 170v28q0 14-24 14H72v-31m-6 8 6-8 6 8" />
    </g>
    <g className="diagram-label"><text x="69" y="55">documents</text><text x="199" y="104">retrieve</text><text x="198" y="150">context</text><text x="335" y="57">answer</text><text x="120" y="241">trace it back to the source</text></g>
    <path className="diagram-pencil" d="M50 249q72 8 145-3" />
  </>;
}

function RecommendationDiagram() {
  return <>
    <path className="diagram-wash" d="M39 54l124-19 190 27 23 149-143 20-206-34Z" />
    <g className="diagram-ink">
      <path d="M28 74l83 1-1 97-82-2Z M28 97h82m-82 24 82-1m-82 26h82 M52 77v92m34-92v93" />
      <path className="diagram-link" d="M117 119h30m-8-6 8 6-8 6 M235 120h29m-8-6 8 6-8 6" />
      <path d="M154 79l77 2-26 47v30l-21 13v-43Z M166 95h53m-45 13h39" />
      <path d="M275 65l93 2-1 44-94-1Z M276 122l92 1-1 45-94-2Z M275 179l93 2-1 43-94-1Z" />
      <path d="M283 85l11-9 12 10m-20-3v17h16V83m-19 59 11-10 12 11m-20-4v17h16v-17m-19 60 11-9 12 10m-20-3v17h16v-17 M315 83h39m-39 10h25m-25 47h39m-39 10h30m-30 47h39m-39 10h20" />
    </g>
    <g className="diagram-label"><text x="69" y="58">NYC listings</text><text x="193" y="202">filter</text><text x="322" y="251">explore &amp; compare</text></g>
    <path className="diagram-pencil" d="M165 209q24 7 51-2" />
    <text className="diagram-note" x="35" y="218" transform="rotate(-7 35 218)">find the fit</text>
  </>;
}

function PipelineDiagram() {
  return <>
    <path className="diagram-wash" d="M26 63q103-29 171-6t174-3l5 155-107 16-117-17-123 8Z" />
    <g className="diagram-ink">
      <path d="M28 91h82v65H27Z M34 111h12l6-13 8 29 8-20 8 11h27 M34 141h17l6-12 9 18 7-14 7 6h23" />
      <path className="diagram-link" d="M115 122h29m-8-6 8 6-8 6 M224 122h28v-39h28m-8-6 8 6-8 6 M252 123v43h28m-8-6 8 6-8 6" />
      <path d="M154 80l57 1 1 86-59-2Z M164 93h38v14h-39Z M164 117h38v14h-39Z M164 141h38v14h-39Z" />
      <path d="M290 63l65 2v42l-65-1Z M291 146l64-1 1 43-67-1Z M303 76l-7 8 7 8m30-16 7 8-7 8 M303 158l-7 8 7 8m30-16 7 8-7 8" />
      <path className="diagram-observe" d="M322 110v25m-6-8 6 8 6-8 M183 174v41h131v-21m-6 8 6-8 6 8" />
    </g>
    <g className="diagram-label"><text x="69" y="76">neural data</text><text x="183" y="65">job wizard</text><text x="322" y="47">worker</text><text x="244" y="244">follow every stage</text></g>
    <path className="diagram-pencil" d="M187 251q53 6 107-2" />
  </>;
}

const diagrams = {
  observability: ObservabilityDiagram,
  "case-graph": CaseGraphDiagram,
  medical: MedicalDiagram,
  recommendation: RecommendationDiagram,
  pipeline: PipelineDiagram,
};

export function ProjectDiagram({ sketch, title }: { sketch: Project["sketch"]; title: string }) {
  const Diagram = diagrams[sketch];
  const steps = sketchSteps[sketch];
  return (
    <ProjectSketch sketch={sketch} title={title} caption={captions[sketch]} steps={steps}>
      <svg viewBox="0 0 400 270" role="img" aria-label={descriptions[sketch]}>
        <g aria-hidden="true">
          {steps.map((phase, index) => (
            <circle key={phase.label} className="project-sketch__focus" data-sketch-focus={index} cx={phase.focus[0]} cy={phase.focus[1]} r={phase.focus[2]} opacity={0} />
          ))}
        </g>
        <Diagram />
        <g aria-hidden="true">
          {steps.map((phase, index) => (
            <path key={phase.label} className="project-sketch__route" data-sketch-route={index} d={phase.path} pathLength={1} strokeDashoffset={1} opacity={0} />
          ))}
          <g className="project-sketch__token" opacity={0}><circle r="4.5" /><circle className="project-sketch__token-center" r="1.5" /></g>
        </g>
      </svg>
    </ProjectSketch>
  );
}
