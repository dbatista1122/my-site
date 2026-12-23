import type { Project } from "@/types";

export const projects: Project[] = [
  {
    slug: "diego-abc",
    title: "diego.abc",
    image: "/covers/diego-abc.svg",
    description: "This website: a portfolio you walk through like a small gallery.",
    longDescription:
      "I wanted my work to feel like something you browse, not a page you skim. Each project hangs in a gilded frame that grows as you reach it, and the color stands out against a black and white page. On the landing page, my portrait draws itself, looks around, and then the same line redraws itself as the places that shaped me. Your cursor is an eraser. Visitors who prefer reduced motion get a still version, and phones get a lighter one.",
    githubUrl: "https://github.com/diegoxabc/my-site",
    tags: ["Design", "3D", "Web"],
    techStack: ["Next.js", "TypeScript", "Three.js", "GSAP", "Motion", "Tailwind CSS"],
    featured: true,
    publishedAt: "2026-12-22",
  },
  {
    slug: "project-two",
    title: "Project Two",
    image: "/covers/project-two.svg",
    description: "An open-source tool that developers love.",
    tags: ["Open Source", "CLI"],
    techStack: ["Rust", "TypeScript"],
    featured: true,
    publishedAt: "2024-02-20",
  },
  {
    slug: "project-three",
    title: "Project Three",
    image: "/covers/project-three.svg",
    description: "A creative experiment with generative art.",
    liveUrl: "https://example.com",
    tags: ["Creative", "WebGL"],
    techStack: ["Three.js", "React"],
    featured: false,
    publishedAt: "2024-03-10",
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
