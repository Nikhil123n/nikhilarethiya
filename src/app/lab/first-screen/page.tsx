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
// underlined. Wording comes only from the description and evidence in src/data/projects.ts.
const labCopy: Record<string, Pick<Project, "descriptionHighlights"> & Partial<Pick<Project, "description">>> = {
  "link-shrink": {
    description: "A URL shortener built around the work that follows launch: secure delivery, useful monitoring, and a plan for when things go wrong (TLS, CI/CD, and SEV-2 incident runbooks).",
    descriptionHighlights: ["secure delivery", "useful monitoring", "SEV-2 incident runbooks"],
  },
  "dail-living-case-graph": {
    description: "Turning litigation spreadsheets into a connected research tool, with AI-assisted extraction and a graph that makes relationships explorable: 3,732 relationships in a Neo4j knowledge graph.",
    descriptionHighlights: ["litigation spreadsheets", "3,732 relationships", "Neo4j knowledge graph"],
  },
  "medical-document-ai-rag": { descriptionHighlights: ["hybrid retrieval", "entity extraction", "confidence scoring"] },
  "airbnb-recommendation-system": { descriptionHighlights: ["New York City Airbnb listings", "filtering", "clearer comparison"] },
  "neural-data-processing-platform": { descriptionHighlights: ["job wizard", "SpikeInterface worker", "job history"] },
};
const labProjects = projects.map((project) => ({ ...project, ...labCopy[project.id] }));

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
        />
      </div>
    </SmoothScrollProvider>
  );
}
