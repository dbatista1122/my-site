import type { Metadata } from "next";
import { IndexRow } from "@/components/index-row";
import { PageIntro } from "@/components/page-intro";
import { getAllPosts } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";

const description = "What I’m learning about software, and the occasional tangent.";

export const metadata: Metadata = {
  title: "Blog",
  description,
  openGraph: { title: "Blog", description },
};

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <>
      <PageIntro label="Blog">
        Thoughts on software, product development, and the occasional tangent.
      </PageIntro>
      <div className="split px-4">
        <div className="hidden md:block md:border-r" />
      <ul className="md:pl-4">
        {posts.map((post) => (
          <IndexRow
            key={post.slug}
            href={`/blog/${post.slug}`}
            title={post.title}
            description={post.description}
            meta={`${post.category}, ${formatDate(post.publishedAt)}, ${post.readingTime}`}
          />
        ))}
      </ul>
      </div>
    </>
  );
}
