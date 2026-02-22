import type { Metadata } from "next";
import { Github, Linkedin, Mail, Twitter, Instagram } from "lucide-react";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${siteConfig.name} - GitHub, LinkedIn, Email, Twitter.`,
  openGraph: {
    title: "Contact",
    description: `Get in touch with ${siteConfig.name}.`,
  },
};

const links = [
  {
    href: siteConfig.links.github,
    label: "GitHub",
    icon: Github,
    description: "Code, projects, and open source contributions",
  },
  {
    href: siteConfig.links.linkedin,
    label: "LinkedIn",
    icon: Linkedin,
    description: "Professional profile and experience",
  },
  {
    href: siteConfig.links.twitter,
    label: "Twitter / X",
    icon: Twitter,
    description: "Thoughts and updates on engineering and life",
  },
  {
    href: siteConfig.links.instagram,
    label: "Instagram",
    icon: Instagram,
    description: "A more personal look beyond the code",
  },
  {
    href: `mailto:${siteConfig.links.email}`,
    label: "Email",
    icon: Mail,
    description: "For longer conversations and opportunities",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-16 text-center">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground md:text-6xl">
          Get in Touch
        </h1>
        <p className="mx-auto max-w-2xl text-xl text-muted-foreground">
          I&apos;m always open to new opportunities, collaborations, or just
          a friendly chat. Pick your preferred channel below.
        </p>
      </header>

      <div className="grid gap-6 sm:grid-cols-2">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.href.startsWith("mailto:") ? undefined : "_blank"}
            rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
            className="group flex flex-col rounded-xl border border-border/40 bg-muted/20 p-6 transition-all hover:border-accent/30 hover:bg-muted/40"
          >
            <link.icon className="mb-4 size-8 text-accent" />
            <h2 className="mb-2 font-semibold text-foreground group-hover:text-accent">
              {link.label}
            </h2>
            <p className="text-sm text-muted-foreground">{link.description}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
