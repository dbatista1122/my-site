# Personal Portfolio & Blog

A bold, dark-mode-first personal website for Software Engineers. Built with Next.js 15+, React 19, Tailwind CSS v4, Framer Motion, MDX, and Shadcn/ui.

## Features

- **Portfolio** — Showcase projects with tech stack badges, live demos, and GitHub links
- **Blog** — MDX-powered posts with category filtering, reading time, table of contents, and Shiki syntax highlighting
- **Personal Brand** — About page with experience timeline, skills grid, and downloadable resume

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Framer Motion
- next-mdx-remote + Shiki
- next-themes (dark/light mode)
- Shadcn/ui components

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Customize site config**

   Edit `lib/site.ts` with your name, links (GitHub, LinkedIn, Twitter, email), and URL.

3. **Add your content**

   - **Projects**: Edit `lib/projects.ts` to add/update your projects
   - **Blog posts**: Add MDX files to `content/posts/` with frontmatter:
     ```yaml
     ---
     title: "Post Title"
     description: "Short description"
     category: "Technical"  # or Personal, etc.
     publishedAt: "2024-03-01"
     ---
     ```
   - **Resume**: Place your `resume.pdf` in the `public/` folder

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
  (home)/          # Homepage components (hero, featured projects, latest posts)
  about/           # About page with timeline & skills
  blog/            # Blog list + [slug] for individual posts
  contact/         # Contact links
  projects/        # Projects grid
components/
  ui/              # Shadcn base components
content/
  posts/           # MDX blog posts
lib/
  mdx.ts           # MDX parsing, Shiki, reading time
  projects.ts      # Project data
  site.ts          # Site config
  utils.ts         # cn() helper
types/
  index.ts         # Shared types
```

## Deploy on Vercel

The project is configured for zero-config Vercel deployment. Push to GitHub and import the repo in [Vercel](https://vercel.com/new).
