import { renderOgImage } from "@/lib/og";
import { getProjectBySlug } from "@/lib/projects";

export const alt = "Project";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function Image({ params }: Props) {
  const project = getProjectBySlug((await params).slug);
  return renderOgImage("Work", project?.title ?? "Project not found");
}
