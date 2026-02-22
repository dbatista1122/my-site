import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "project-one",
    title: "Project One",
    description: "A compelling project that showcases your skills.",
    longDescription:
      "A full-stack application built with modern technologies. Demonstrates clean architecture, performance optimization, and thoughtful UX design.",
    image: "/placeholder-project.jpg",
    liveUrl: "https://example.com",
    githubUrl: "https://github.com",
    tags: ["Full Stack", "React", "Node.js"],
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Tailwind"],
    featured: true,
    publishedAt: "2024-01-15",
  },
  {
    slug: "project-two",
    title: "Project Two",
    description: "An open-source tool that developers love.",
    tags: ["Open Source", "CLI"],
    techStack: ["Rust", "TypeScript"],
    featured: true,
    publishedAt: "2024-02-20",
  },
  {
    slug: "project-three",
    title: "Project Three",
    description: "A creative experiment with generative art.",
    liveUrl: "https://example.com",
    tags: ["Creative", "WebGL"],
    techStack: ["Three.js", "React"],
    featured: false,
    publishedAt: "2024-03-10",
  },
];

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
