import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { siteConfig, socialLinks } from "@/lib/site";
import { CopyEmail } from "./copy-email";

const description = "Get in touch with me.";

export const metadata: Metadata = {
  title: "Contact",
  description,
  openGraph: { title: "Contact", description },
};

const { email } = siteConfig.links;
const row =
  "block py-5 text-3xl font-semibold leading-none tracking-[-0.035em] transition-colors duration-150 hover:text-signal md:text-5xl";

export default function ContactPage() {
  return (
    <>
      <PageIntro label="Contact">
        I’m always open to new opportunities, collaborations, or just a friendly chat.
      </PageIntro>
      <div className="split px-4">
        <div className="hidden md:block md:border-r" />
        <ul className="md:pl-4">
          {email && (
            <li className="border-b">
              <CopyEmail email={email} className={row} />
            </li>
          )}
          {socialLinks.map(({ label, href }) => (
            <li key={label} className="border-b last:border-b-0">
              <a href={href} target="_blank" rel="noopener noreferrer" className={row}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
