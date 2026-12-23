import Image from "next/image";
import type { Project } from "@/types";
import frame from "./frame.webp";

const sizes = "(min-width: 48rem) 48vw, 78vw";

/** A project's picture in a gilded frame. The frame itself is carved by scripts/make-frame.mjs. */
export function Cover({ project }: { project: Project }) {
  return (
    <span className="relative block size-full">
      <span className="absolute inset-[12%] block">
        <Image src={project.image} alt="" fill loading="eager" sizes={sizes} className="object-cover" />
        {/* The frame stands proud of the picture, so it shades the edges. */}
        <span className="absolute inset-0 shadow-[inset_0_0.4rem_1rem_#0009]" />
      </span>
      <Image
        src={frame}
        alt=""
        fill
        loading="eager"
        sizes={sizes}
        className="drop-shadow-[0_1rem_1.25rem_#0007]"
      />
    </span>
  );
}
