export const siteConfig = {
  name: "diego.abc",
  title: "Software Engineer",
  description:
    "I’m a software engineer working at the intersection of product, reliability, and user experience.",
  url: "https://my-site-pi-lovat.vercel.app",
  links: {
    github: "https://github.com/diegoxabc",
    linkedin: "https://www.linkedin.com/in/dbatistacruz/",
    twitter: "https://x.com/diegoxabc",
    // Leave empty to hide email across the site.
    email: "dabatistacruz@gmail.com",
  },
  // Shown on the About page once this file exists in /public.
  resumeUrl: "/resume.pdf",
};

export const socialLinks = [
  { label: "LinkedIn", href: siteConfig.links.linkedin },
  { label: "GitHub", href: siteConfig.links.github },
  { label: "X", href: siteConfig.links.twitter },
];
