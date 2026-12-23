export interface Chapter {
  id: string;
  label: string;
  facts: string[];
  statement: string;
}

/** Order matters: each chapter maps to the drawing at the same index. */
export const chapters: Chapter[] = [
  {
    id: "intro",
    label: "Intro",
    facts: [],
    statement:
      "Hey! I’m Diego, a software engineer who cares deeply about reliability, accessibility, and thoughtful product experiences.",
  },
  {
    id: "origin",
    label: "Where I’m from",
    facts: ["Cuba", "Miami"],
    statement:
      "I’m a Cuban American immigrant. My family brought me to Miami to follow our dreams.",
  },
  {
    id: "education",
    label: "Education",
    facts: ["University of Florida", "2019 – 2024"],
    statement:
      "At the University of Florida, I took on engineering, research, and leadership.",
  },
  {
    id: "career",
    label: "Career",
    facts: ["Salesforce", "Software Engineer", "Present"],
    statement:
      "Today I work on large-scale, customer-facing systems at Salesforce.",
  },
];
