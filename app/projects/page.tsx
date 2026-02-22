import type { Metadata } from "next";
import { ProjectsGrid } from "./projects-grid";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description: `Explore ${siteConfig.name}'s portfolio of software projects.`,
  openGraph: {
    title: "Projects",
    description: `Explore ${siteConfig.name}'s portfolio of software projects.`,
  },
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <header className="mb-16">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground md:text-6xl">
          Projects
        </h1>
        <p className="max-w-2xl text-xl text-muted-foreground">
          A selection of things I&apos;ve built — from full-stack apps to
          open-source tools.
        </p>
      </header>
      <ProjectsGrid />
    </div>
  );
}
