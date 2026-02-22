import Link from "next/link";
import { getAllPosts } from "@/lib/mdx";
import { PostCard } from "@/components/post-card";

export async function LatestPosts() {
  const posts = await getAllPosts();
  const latest = posts.slice(0, 3);

  return (
    <section className="border-t border-border/40">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Latest from the blog
          </h2>
          <Link
            href="/blog"
            className="text-sm font-medium text-accent hover:underline"
          >
            View all posts →
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
        {latest.length === 0 && (
          <p className="text-center text-muted-foreground">
            No posts yet. Check back soon!
          </p>
        )}
      </div>
    </section>
  );
}
