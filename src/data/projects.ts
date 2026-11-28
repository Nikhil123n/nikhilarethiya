import type { Project } from "./types";

// Word joiners keep "SEV-2" from breaking at its hyphen.
const sev2 = "SEV⁠-⁠2";

// No project has a live demo yet: the card's Live demo link falls back to githubUrl.
// Backlog: add liveDemoUrl values (docs/interaction-upgrade-plan.md).
export const projects: Project[] = [
  {
    id: "link-shrink",
    title: "Link-Shrink",
    category: "Observability",
    tags: ["Python", "Flask", "Prometheus", "Grafana", "PostgreSQL", "Docker"],
    sketch: "observability",
    description: `A URL shortener run like a production service, with TLS, CI/CD, Prometheus and Grafana monitoring, and ${sev2} incident runbooks.`,
    descriptionHighlights: ["TLS", "Prometheus and Grafana monitoring", `${sev2} incident runbooks`],
    caseNote: {
      title: "Self-hosted monitoring.",
      body: "Prometheus and Grafana run in the same stack as the service, so the team also owns metrics storage, alert rules and dashboards. The runbooks tell an operator what to do when an alert fires.",
    },
    githubUrl: "https://github.com/Nikhil123n/Link-Shrink",
    ctaLabel: "GitHub",
  },
  {
    id: "dail-living-case-graph",
    title: "DAIL Living Case Graph",
    category: "Knowledge graphs",
    tags: ["Python", "Gemini", "Neo4j", "FastAPI", "React", "D3.js"],
    sketch: "case-graph",
    description: "Turns litigation spreadsheets into a research tool. AI-assisted extraction builds a Neo4j knowledge graph of 3,732 relationships you can explore.",
    descriptionHighlights: ["litigation spreadsheets", "Neo4j knowledge graph", "3,732 relationships"],
    caseNote: {
      title: "A graph with a review step.",
      body: "Cases connect to organizations, AI systems, courts and source documents in Neo4j. Lower-confidence extractions wait in a review queue until a person approves them for the research graph.",
    },
    githubUrl: "https://github.com/Nikhil123n/dail-knowledge-graph",
    ctaLabel: "GitHub",
  },
  {
    id: "medical-document-ai-rag",
    title: "Medical Document AI with RAG",
    category: "Document intelligence",
    tags: ["GCP", "Dialogflow CX", "Vertex AI", "FastAPI"],
    sketch: "medical",
    description: "An assistant that finds information in medical documents, using hybrid retrieval, entity extraction and confidence scoring in one workflow.",
    descriptionHighlights: ["hybrid retrieval", "entity extraction", "confidence scoring"],
    caseNote: {
      title: "Context before answers.",
      body: "Hybrid retrieval pulls context from the source documents before the assistant answers. Entity extraction and confidence scoring run in the same workflow.",
    },
    ctaLabel: "Source not available",
  },
  {
    id: "airbnb-recommendation-system",
    title: "Airbnb Recommendation System",
    category: "Recommendations",
    tags: ["Julia", "Data filtering", "Visualization"],
    sketch: "recommendation",
    description: "A Julia project that processes, filters and visualizes New York City Airbnb listings, so a large set of options is easier to compare.",
    descriptionHighlights: ["Julia", "New York City Airbnb listings", "easier to compare"],
    caseNote: {
      title: "Written in Julia.",
      body: "The data processing, filtering and visualization are all in Julia, working from the full set of New York City listings down to a shorter list to compare.",
    },
    githubUrl: "https://github.com/Nikhil123n/csci_6221-1",
    ctaLabel: "GitHub",
  },
  {
    id: "neural-data-processing-platform",
    title: "Neural Data Processing Platform",
    category: "Data pipelines",
    tags: ["Django", "Docker", "Nginx", "SpikeInterface"],
    sketch: "pipeline",
    description: "A Django platform for neural spike sorting: a step-by-step job wizard hands each recording to a SpikeInterface worker, and a dashboard and job history keep every run in view.",
    descriptionHighlights: ["job wizard", "SpikeInterface worker", "job history"],
    caseNote: {
      title: "From wizard to worker.",
      body: "A guided wizard collects the recording and each processing step, from bad channels to sorting and post-processing. A separate SpikeInterface worker, run under Supervisord behind Nginx, does the sorting while the dashboard and job history keep each run visible.",
    },
    githubUrl: "https://github.com/Nikhil123n/SND_Lab",
    ctaLabel: "GitHub",
  },
];
