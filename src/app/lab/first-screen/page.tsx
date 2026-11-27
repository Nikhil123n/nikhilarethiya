import type { Metadata } from "next";
import { PortfolioShell } from "@/components/portfolio/PortfolioShell";
import { SmoothScrollProvider } from "@/components/portfolio/SmoothScrollProvider";
import { certifications, education, experience, navItems, projects, scenes, siteConfig, skills } from "@/data";
import "./first-screen.css";

export const metadata: Metadata = {
  title: "First-screen review · Nikhil Arethiya",
  robots: { index: false, follow: false },
};

// The full home page with the proposals under review, scoped by .lab-first-screen.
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
          unifiedNicCard
        />
      </div>
    </SmoothScrollProvider>
  );
}
