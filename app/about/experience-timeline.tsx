"use client";

import { motion } from "framer-motion";

const experiences = [
  {
    title: "Software Engineer",
    company: "Salesforce",
    period: "Present",
    description:
      "Working on large-scale, customer-facing systems with a focus on reliability, performance, and developer experience.",
  },
  {
    title: "Student",
    company: "University of Florida",
    period: "2019 – 2024",
    description:
      "Completed a rigorous engineering curriculum while balancing research, leadership, and scholarship programs.",
  },
];

export function ExperienceTimeline() {
  return (
    <div className="relative">
      <div className="absolute left-4 top-0 h-full w-px bg-border md:left-6" />
      <div className="space-y-12">
        {experiences.map((exp, i) => (
          <motion.div
            key={`${exp.company}-${exp.title}`}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
            className="relative pl-12 md:pl-16"
          >
            <div className="absolute left-0 top-1 size-3 rounded-full bg-accent md:left-3" />
            <h3 className="font-semibold text-foreground">{exp.title}</h3>
            <p className="mb-1 text-sm text-accent">{exp.company}</p>
            <p className="mb-2 text-xs text-muted-foreground">{exp.period}</p>
            <p className="text-muted-foreground">{exp.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
