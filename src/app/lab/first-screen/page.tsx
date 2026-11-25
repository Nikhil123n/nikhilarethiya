import type { Metadata } from "next";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";
import { certifications, education, experience, navItems, projects, scenes, siteConfig, skills } from "@/data";
import "./first-screen.css";

export const metadata: Metadata = {
  title: "First-screen review · Nikhil Arethiya",
  robots: { index: false, follow: false },
};

// The full home page with two proposals applied, scoped by .lab-first-screen:
// a hero that fits a laptop's first screen, and a compact phone toolkit.
export default function FirstScreenLabPage() {
  return (
    <SmoothScrollProvider>
      <div className="lab-first-screen">
        <PortfolioShell
          navItems={navItems}
          scenes={scenes}
          site={siteConfig}
          projects={projects}
          skills={skills}
          certifications={certifications}
          education={education}
          experience={experience}
        />
      </div>
    </SmoothScrollProvider>
  );
}
