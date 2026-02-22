"use client";

import { motion } from "framer-motion";

const skills = {
  frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
  backend: ["Node.js", "PostgreSQL", "REST APIs", "GraphQL"],
  tools: ["Git", "Vercel", "Figma", "VS Code"],
  other: ["Technical Writing", "Code Review", "Mentoring"],
};

export function SkillsGrid() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {Object.entries(skills).map(([category, items], i) => (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
          className="rounded-xl border border-border/40 bg-muted/20 p-6"
        >
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-accent">
            {category}
          </h3>
          <div className="flex flex-wrap gap-2">
            {items.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-accent/20 px-3 py-1 text-sm font-medium text-accent"
              >
                {skill}
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
