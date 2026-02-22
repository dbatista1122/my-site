import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { serialize } from "next-mdx-remote/serialize";
import rehypeSlug from "rehype-slug";
import rehypeShiki from "@shikijs/rehype";
import type { BlogPostFrontmatter } from "@/types";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export interface PostWithMeta extends BlogPostFrontmatter {
  slug: string;
  readingTime: string;
}

export async function getAllPosts(): Promise<PostWithMeta[]> {
  if (!fs.existsSync(POSTS_DIR)) return [];

  const files = fs.readdirSync(POSTS_DIR);
  const posts = await Promise.all(
    files
      .filter((f) => f.endsWith(".mdx"))
      .map(async (filename) => {
        const filePath = path.join(POSTS_DIR, filename);
        const raw = fs.readFileSync(filePath, "utf-8");
        const { data } = matter(raw);
        const stats = readingTime(raw);
        return {
          slug: filename.replace(/\.mdx$/, ""),
          ...(data as BlogPostFrontmatter),
          readingTime: stats.text,
        };
      })
  );

  return posts.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getPostBySlug(slug: string) {
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  const stats = readingTime(raw);

  const mdxSource = await serialize(content, {
    parseFrontmatter: true,
    mdxOptions: {
      development: process.env.NODE_ENV === "development",
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeShiki,
          {
            theme: "github-dark",
          },
        ],
      ],
    },
  });

  return {
    slug,
    ...(data as BlogPostFrontmatter),
    readingTime: stats.text,
    mdxSource,
  };
}

export function getPostSlugs(): string[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}
