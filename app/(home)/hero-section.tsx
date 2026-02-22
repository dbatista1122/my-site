"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.2,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/40">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,hsl(var(--accent)/0.08),transparent)]" />
      <div className="mx-auto max-w-6xl px-6 py-24 md:py-32 lg:py-40">
        <motion.div
          variants={container}
          initial="hidden"
          animate="visible"
          className="max-w-3xl"
        >
          <motion.p
            variants={item}
            className="mb-4 text-sm font-medium uppercase tracking-widest text-accent"
          >
            Software Engineer & Developer
          </motion.p>
          <motion.h1
            variants={item}
            className="mb-6 text-5xl font-bold tracking-tight text-foreground md:text-6xl lg:text-7xl"
          >
            Building digital experiences that{" "}
            <span className="text-accent">matter</span>
          </motion.h1>
          <motion.p
            variants={item}
            className="mb-10 max-w-2xl text-xl text-muted-foreground"
          >
            I craft performant, accessible web applications. Portfolio, blog,
            and a space to share what I&apos;m learning along the way.
          </motion.p>
          <motion.div variants={item} className="flex flex-wrap gap-4">
            <Button size="lg" asChild>
              <Link href="/projects">View projects</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/blog">Read the blog</Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
