"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { getFeaturedProjects } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const projects = getFeaturedProjects();

export function FeaturedProjects() {
  return (
    <div>
      <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Featured Projects
      </h2>
      <div className="space-y-6">
        {projects.map((project, i) => (
          <motion.article
            key={project.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="group rounded-xl border border-border/40 bg-muted/20 p-6 transition-colors hover:border-accent/30 hover:bg-muted/40"
          >
            <h3 className="mb-2 font-semibold text-foreground group-hover:text-accent">
              {project.title}
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              {project.description}
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {project.techStack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-medium",
                    "bg-accent/20 text-accent"
                  )}
                >
                  {tech}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              {project.liveUrl && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="size-3.5" />
                    Live
                  </a>
                </Button>
              )}
              {project.githubUrl && (
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github className="size-3.5" />
                    Code
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/projects#${project.slug}`}>View details</Link>
              </Button>
            </div>
          </motion.article>
        ))}
      </div>
      <Button variant="link" className="mt-6 px-0" asChild>
        <Link href="/projects">View all projects →</Link>
      </Button>
    </div>
  );
}
