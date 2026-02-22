"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ExternalLink, Github } from "lucide-react";
import { projects } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProjectsGrid() {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, i) => (
        <motion.article
          key={project.slug}
          id={project.slug}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
          className="group flex flex-col overflow-hidden rounded-xl border border-border/40 bg-muted/20 transition-all hover:border-accent/30 hover:bg-muted/40"
        >
          <div className="flex flex-1 flex-col p-6">
            <h2 className="mb-2 text-xl font-semibold text-foreground group-hover:text-accent">
              {project.title}
            </h2>
            <p className="mb-4 flex-1 text-sm text-muted-foreground">
              {project.description}
            </p>
            <div className="mb-4 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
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
            <div className="flex flex-wrap gap-2">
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
            </div>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
