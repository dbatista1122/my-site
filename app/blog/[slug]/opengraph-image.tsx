import { getPostBySlug } from "@/lib/mdx";
import { renderOgImage } from "@/lib/og";

export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function Image({ params }: Props) {
  const post = await getPostBySlug((await params).slug);
  return renderOgImage(post?.category ?? "Blog", post?.title ?? "Post not found");
}
