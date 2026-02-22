"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import type { PostWithMeta } from "@/lib/mdx";

interface PostCardProps {
  post: PostWithMeta;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4 }}
    >
      <Link
        href={`/blog/${post.slug}`}
        className="group block rounded-xl border border-border/40 bg-muted/20 p-6 transition-colors hover:border-accent/30 hover:bg-muted/40"
      >
        <span className="mb-2 inline-block text-xs font-medium uppercase tracking-wider text-accent">
          {post.category}
        </span>
        <h3 className="mb-2 font-semibold text-foreground group-hover:text-accent">
          {post.title}
        </h3>
        <p className="mb-4 line-clamp-2 text-sm text-muted-foreground">
          {post.description}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="size-3.5" />
          <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
          <span>·</span>
          <span>{post.readingTime}</span>
        </div>
      </Link>
    </motion.article>
  );
}
