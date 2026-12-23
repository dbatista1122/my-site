import type { Metadata } from "next";
import { projects } from "@/lib/projects";
import { Work } from "./work";

const description = "Things I’ve designed and built.";

export const metadata: Metadata = {
  title: "Work",
  description,
  openGraph: { title: "Work", description },
};

export default function WorkPage() {
  return <Work projects={projects} />;
}
