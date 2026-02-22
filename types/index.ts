export interface Project {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  image?: string;
  liveUrl?: string;
  githubUrl?: string;
  tags: string[];
  techStack: string[];
  featured?: boolean;
  publishedAt: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  readingTime: string;
  content: string;
}

export interface BlogPostFrontmatter {
  title: string;
  description: string;
  category: string;
  publishedAt: string;
}

export interface Experience {
  title: string;
  company: string;
  period: string;
  description: string;
}

export interface Skill {
  name: string;
  category: "frontend" | "backend" | "tools" | "other";
}
