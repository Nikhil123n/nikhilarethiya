import type { Metadata } from "next";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";
import { certifications, education, experience, navItems, projects, scenes, siteConfig, skills, type Project } from "@/data";
import "./first-screen.css";

export const metadata: Metadata = {
  title: "First-screen review · Nikhil Arethiya",
  robots: { index: false, follow: false },
};

// Projects proposal: each card's proof point folded into its description, key phrases
// underlined, and the copy edited for AI-writing tells (slogan titles, sketch narration,
// run-ups, filler). Facts come only from src/data/projects.ts and the existing case notes.
// Word joiners keep "SEV-2" from breaking at its hyphen.
const sev2 = "SEV⁠-⁠2";
const labCopy: Record<string, Pick<Project, "descriptionHighlights" | "caseNote"> & Partial<Pick<Project, "description">>> = {
  "link-shrink": {
    description: `A URL shortener run like a production service, with TLS, CI/CD, Prometheus and Grafana monitoring, and ${sev2} incident runbooks.`,
    descriptionHighlights: ["TLS", "Prometheus and Grafana monitoring", `${sev2} incident runbooks`],
    caseNote: {
      title: "Self-hosted monitoring.",
      body: "Prometheus and Grafana run in the same stack as the service, so the team also owns metrics storage, alert rules and dashboards. The runbooks tell an operator what to do when an alert fires.",
    },
  },
  "dail-living-case-graph": {
    description: "Turns litigation spreadsheets into a research tool. AI-assisted extraction builds a Neo4j knowledge graph of 3,732 relationships you can explore.",
    descriptionHighlights: ["litigation spreadsheets", "Neo4j knowledge graph", "3,732 relationships"],
    caseNote: {
      title: "A graph with a review step.",
      body: "Cases connect to organizations, AI systems, courts and source documents in Neo4j. Lower-confidence extractions wait in a review queue until a person approves them for the research graph.",
    },
  },
  "medical-document-ai-rag": {
    description: "An assistant that finds information in medical documents, using hybrid retrieval, entity extraction and confidence scoring in one workflow.",
    descriptionHighlights: ["hybrid retrieval", "entity extraction", "confidence scoring"],
    caseNote: {
      title: "Context before answers.",
      body: "Hybrid retrieval pulls context from the source documents before the assistant answers. Entity extraction and confidence scoring run in the same workflow.",
    },
  },
  "airbnb-recommendation-system": {
    description: "A Julia project that processes, filters and visualizes New York City Airbnb listings, so a large set of options is easier to compare.",
    descriptionHighlights: ["Julia", "New York City Airbnb listings", "easier to compare"],
    caseNote: {
      title: "Written in Julia.",
      body: "The data processing, filtering and visualization are all in Julia, working from the full set of New York City listings down to a shorter list to compare.",
    },
  },
  "neural-data-processing-platform": {
    descriptionHighlights: ["job wizard", "SpikeInterface worker", "job history"],
    caseNote: {
      title: "From wizard to worker.",
      body: "A guided wizard collects the recording and each processing step, from bad channels to sorting and post-processing. A separate SpikeInterface worker, run under Supervisord behind Nginx, does the sorting while the dashboard and job history keep each run visible.",
    },
  },
};
// Source links read "GitHub", as on the deployed site, wherever a repository exists. Every such
// card also gets Live demo; without a demo URL it points to the repository (backlog: real demos).
const labProjects = projects.map((project) => ({
  ...project,
  ...labCopy[project.id],
  ...(project.githubUrl ? { ctaLabel: "GitHub", liveDemoUrl: project.liveDemoUrl || project.demoUrl || project.githubUrl } : {}),
}));

// The full home page with the proposals under review, scoped by .lab-first-screen.
export default function FirstScreenLabPage() {
  return (
    <SmoothScrollProvider>
      <div className="lab-first-screen">
        <PortfolioShell
          navItems={navItems}
          scenes={scenes}
          site={siteConfig}
          projects={labProjects}
          skills={skills}
          certifications={certifications}
          education={education}
          experience={experience}
          unifiedNicCard
        />
      </div>
    </SmoothScrollProvider>
  );
}
