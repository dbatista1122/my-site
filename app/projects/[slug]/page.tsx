import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { RailSection } from "@/components/rail-section";
import { getProjectBySlug, projects } from "@/lib/projects";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProjectBySlug((await params).slug);
  if (!project) return { title: "Project not found" };
  const { title, description } = project;
  return { title, description, openGraph: { title, description } };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProjectBySlug((await params).slug);
  if (!project) notFound();

  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const links = [
    { label: "Visit site", href: project.liveUrl },
    { label: "View code", href: project.githubUrl },
  ].filter((link) => link.href);

  return (
    <article>
      <PageIntro
        label={project.title}
        aside={<p className="text-quiet">{project.publishedAt.slice(0, 4)}</p>}
      >
        {project.description}
      </PageIntro>
      {project.longDescription && (
        <RailSection title="About">
          <p className="max-w-[60ch] text-lg leading-relaxed">{project.longDescription}</p>
        </RailSection>
      )}
      <RailSection title="Built with">
        <p className="text-lg">{project.techStack.join(", ")}</p>
      </RailSection>
      {links.length > 0 && (
        <RailSection title="Links">
          <ul className="flex gap-6 text-lg">
            {links.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </RailSection>
      )}
      <RailSection title="Next project">
        <Link href={`/projects/${next.slug}`} className="link statement">
          {next.title}
        </Link>
      </RailSection>
    </article>
  );
}
