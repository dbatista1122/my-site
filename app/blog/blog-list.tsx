"use client";

import { useState } from "react";
import { PostCard } from "@/components/post-card";
import type { PostWithMeta } from "@/lib/mdx";

interface BlogListProps {
  posts: PostWithMeta[];
}

export function BlogList({ posts }: BlogListProps) {
  const [filter, setFilter] = useState("All");
  const categoriesList = ["All", ...new Set(posts.map((p) => p.category))];

  const filteredPosts =
    filter === "All"
      ? posts
      : posts.filter((post) => post.category === filter);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2">
        {categoriesList.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              filter === cat
                ? "bg-accent text-accent-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filteredPosts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      {filteredPosts.length === 0 && (
        <p className="py-16 text-center text-muted-foreground">
          No posts in this category yet.
        </p>
      )}
    </div>
  );
}
