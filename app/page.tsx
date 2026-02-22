import Link from "next/link";
import { ArrowRight, Github, Linkedin } from "lucide-react";
import { HeroSection } from "@/app/(home)/hero-section";
import { FeaturedProjects } from "@/app/(home)/featured-projects";
import { LatestPosts } from "@/app/(home)/latest-posts";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="mb-6 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Who I Am
            </h2>
            <p className="mb-6 text-lg leading-relaxed text-muted-foreground">
              I&apos;m a software engineer who builds things for the web. I care
              about clean code, thoughtful design, and shipping products that
              people actually use.
            </p>
            <p className="mb-8 text-muted-foreground">
              When I&apos;m not coding, you might find me exploring new
              technologies, writing about what I learn, or contributing to
              open-source projects.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/about">
                  Learn more about me
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" asChild>
                  <a
                    href={siteConfig.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                  >
                    <Github className="size-4" />
                  </a>
                </Button>
                <Button variant="outline" size="icon" asChild>
                  <a
                    href={siteConfig.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                  >
                    <Linkedin className="size-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
          <FeaturedProjects />
        </div>
      </section>
      <LatestPosts />
      <section className="border-t border-border/40 bg-muted/30">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Let&apos;s work together
            </h2>
            <p className="mb-8 text-lg text-muted-foreground">
              Have a project in mind or just want to say hi? I&apos;d love to
              hear from you.
            </p>
            <Button size="lg" asChild>
              <Link href="/contact">
                Get in touch
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
