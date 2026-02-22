import type { Metadata } from "next";
import { getAllPosts } from "@/lib/mdx";
import { BlogList } from "./blog-list";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: `Technical and personal posts by ${siteConfig.name}.`,
  openGraph: {
    title: "Blog",
    description: `Technical and personal posts by ${siteConfig.name}.`,
  },
};

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <header className="mb-16">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground md:text-6xl">
          Blog
        </h1>
        <p className="max-w-2xl text-xl text-muted-foreground">
          Thoughts on software, product development, and the occasional tangent.
        </p>
      </header>
      <BlogList posts={posts} />
    </div>
  );
}
