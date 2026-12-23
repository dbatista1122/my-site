import type { Metadata } from "next";
import { notFound } from "next/navigation";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { getPostBySlug, getPostSlugs } from "@/lib/mdx";
import { MDXContent } from "./mdx-content";
import { TableOfContents } from "./table-of-contents";
import { PageIntro } from "@/components/page-intro";
import { formatDate } from "@/lib/utils";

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
    <article>
      <PageIntro
        label={post.category}
        aside={
          <div className="text-quiet">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            <p>{post.readingTime}</p>
          </div>
        }
      >
        {post.title}
      </PageIntro>
      <div className="split px-4">
        <div className="pt-4 md:border-r md:pb-4">
          {headings.length > 0 && <TableOfContents headings={headings} />}
        </div>
        <div className="prose prose-lg prose-neutral max-w-[65ch] pb-24 text-ink dark:prose-invert md:pl-4 md:pt-4">
          <p className="lead">{post.description}</p>
          <MDXContent source={post.mdxSource} />
        </div>
      </div>
    </article>
  );
}
