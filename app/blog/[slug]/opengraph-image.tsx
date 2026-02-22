import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/mdx";
import { siteConfig } from "@/lib/site";

export const runtime = "nodejs";
export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return new ImageResponse(
      (
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0a0a0f",
          }}
        >
          <span style={{ color: "white", fontSize: 24 }}>Post not found</span>
        </div>
      ),
      { ...size }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 48,
          backgroundColor: "#1e293b",
          backgroundImage:
            "radial-gradient(ellipse at 50% 0%, rgba(59, 130, 246, 0.15) 0%, transparent 50%)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div
            style={{
              fontSize: 14,
              color: "#60a5fa",
              textTransform: "uppercase",
              letterSpacing: 4,
            }}
          >
            {post.category}
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 700,
              color: "white",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            {post.title}
          </div>
        </div>
        <div
          style={{
            fontSize: 20,
            color: "#a1a1aa",
          }}
        >
          {siteConfig.name}
        </div>
      </div>
    ),
    { ...size }
  );
}
