import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { ExperienceTimeline } from "./experience-timeline";
import { SkillsGrid } from "./skills-grid";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${siteConfig.name} - experience, skills, and background.`,
  openGraph: {
    title: "About",
    description: `Learn more about ${siteConfig.name} - experience, skills, and background.`,
  },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-16">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground md:text-6xl">
          About Me
        </h1>
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
          <div className="relative h-32 w-32 overflow-hidden rounded-full border border-border/60 bg-muted md:h-40 md:w-40">
            <Image
              src="/profile.jpg"
              alt="Professional headshot"
              fill
              sizes="160px"
              className="object-cover"
            />
          </div>
          <p className="max-w-2xl text-xl text-muted-foreground">
            I&apos;m a software engineer who cares deeply about reliability,
            accessibility, and thoughtful product experiences.
          </p>
        </div>
      </header>

      <section className="mb-20">
        <h2 className="mb-8 text-2xl font-bold text-foreground">
          The Story So Far
        </h2>
        <p className="mb-6 leading-relaxed text-muted-foreground">
          Over the past few years I&apos;ve gone from being curious about how
          the web works to building production systems at scale. I&apos;ve had
          the chance to work with teams at companies like Salesforce while
          studying at the University of Florida, balancing real-world impact
          with a strong academic foundation.
        </p>
        <p className="mb-6 leading-relaxed text-muted-foreground">
          Along the way I&apos;ve been recognized with honors such as the
          President&apos;s Honor Roll, the Machen Florida Opportunity Scholar
          program, and support from the Hispanic Scholarship Fund. Those
          experiences shaped how I think about opportunity, mentorship, and
          building tools that help others succeed.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          I&apos;m comfortable working in both English and Spanish, and I enjoy
          collaborating across disciplines—engineering, product, and design. I
          also write about what I learn—check out the{" "}
          <Link href="/blog" className="font-medium text-accent hover:underline">
            blog
          </Link>{" "}
          for technical deep-dives and occasional reflections.
        </p>
      </section>

      <section className="mb-20">
        <h2 className="mb-8 text-2xl font-bold text-foreground">
          Experience
        </h2>
        <ExperienceTimeline />
      </section>

      <section className="mb-20">
        <h2 className="mb-8 text-2xl font-bold text-foreground">Skills</h2>
        <SkillsGrid />
      </section>

      <section className="rounded-xl border border-border/40 bg-muted/20 p-8">
        <h2 className="mb-4 text-xl font-semibold text-foreground">
          Resume
        </h2>
        <p className="mb-6 text-muted-foreground">
          Prefer a traditional format? Download my resume for a concise overview
          of my experience and skills.
        </p>
        <Button asChild>
          <a href={siteConfig.resumeUrl} download>
            <Download className="size-4" />
            Download Resume
          </a>
        </Button>
      </section>
    </div>
  );
}
