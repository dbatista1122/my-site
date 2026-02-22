import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getPostBySlug, getPostSlugs } from "@/lib/mdx";
import { MDXContent } from "./mdx-content";
import { TableOfContents } from "./table-of-contents";
import { siteConfig } from "@/lib/site";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function extractHeadingsFromContent(content: string): { id: string; text: string; level: number }[] {
  const headings: { id: string; text: string; level: number }[] = [];
  const lines = content.split("\n");
  for (const line of lines) {
    const h2Match = line.match(/^##\s+(.+)$/);
    const h3Match = line.match(/^###\s+(.+)$/);
    if (h2Match) {
      const text = h2Match[1].trim();
      headings.push({ id: slugify(text), text, level: 2 });
    } else if (h3Match) {
      const text = h3Match[1].trim();
      headings.push({ id: slugify(text), text, level: 3 });
    }
  }
  return headings;
}

export async function generateStaticParams() {
  const slugs = getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  const filePath = path.join(process.cwd(), "content", "posts", `${slug}.mdx`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const { content } = matter(raw);
  const headings = extractHeadingsFromContent(content);

  return (
    <article className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-12">
        <span className="mb-2 inline-block text-sm font-medium uppercase tracking-wider text-accent">
          {post.category}
        </span>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          {post.title}
        </h1>
        <p className="mb-4 text-lg text-muted-foreground">
          {post.description}
        </p>
        <div className="flex gap-4 text-sm text-muted-foreground">
          <time dateTime={post.publishedAt}>
            {new Date(post.publishedAt).toLocaleDateString()}
          </time>
          <span>{post.readingTime}</span>
        </div>
      </header>

      <div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
        <div className="min-w-0 flex-1">
          <div className="prose prose-neutral dark:prose-invert max-w-none">
            <MDXContent source={post.mdxSource} />
          </div>
        </div>
        {headings.length > 0 && (
          <aside className="lg:w-56 shrink-0">
            <TableOfContents headings={headings} />
          </aside>
        )}
      </div>
    </article>
  );
}
