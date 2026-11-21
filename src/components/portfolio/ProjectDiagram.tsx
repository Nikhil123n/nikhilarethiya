import type { Project } from "@/data";

const captions: Record<Project["sketch"], string> = {
  observability: "A small service. The whole operating picture.",
  "case-graph": "From rows of information to relationships worth exploring.",
  medical: "Find the source. Bring the context. Then answer.",
  recommendation: "A clearer path through New York City listings.",
  pipeline: "Keep the data moving. Keep the work visible.",
};

const descriptions: Record<Project["sketch"], string> = {
  observability: "System sketch: a request reaches the Flask API, which reads and writes Postgres. Metrics and runbooks support operating the service.",
  "case-graph": "System sketch: source rows become connected evidence linking cases, people, and entities in a knowledge graph.",
  medical: "System sketch: documents supply retrieved context for an answer. The answer is traced back to its source documents.",
  recommendation: "System sketch: NYC listings pass through a filter to support exploration and comparison.",
  pipeline: "System sketch: neural data enters a job queue and is processed by workers, with monitoring across every stage.",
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
    <g className="diagram-label"><text x="64" y="199">source rows</text><text x="192" y="26">people</text><text x="286" y="29">cases</text><text x="338" y="159">entities</text><text x="266" y="246">connected evidence</text></g>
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
    <g className="diagram-label"><text x="69" y="76">neural data</text><text x="183" y="65">job queue</text><text x="322" y="47">workers</text><text x="244" y="244">follow every stage</text></g>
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

export function ProjectDiagram({ sketch }: { sketch: Project["sketch"] }) {
  const Diagram = diagrams[sketch];
  return (
    <figure className={`project-diagram project-diagram--${sketch}`}>
      <span className="project-diagram__label" aria-hidden="true">WORKING SKETCH</span>
      <svg viewBox="0 0 400 270" role="img" aria-label={descriptions[sketch]}>
        <Diagram />
      </svg>
      <figcaption>{captions[sketch]}</figcaption>
    </figure>
  );
}
