import Link from "next/link";

interface IndexRowProps {
  href: string;
  title: string;
  description: string;
  meta: string;
}

/** One line in a list of projects or posts. */
export function IndexRow({ href, title, description, meta }: IndexRowProps) {
  return (
    <li className="border-b last:border-b-0">
      <Link
        href={href}
        className="group grid gap-x-6 gap-y-2 py-5 transition-colors duration-150 hover:text-signal md:grid-cols-[1fr_minmax(0,20rem)] md:items-baseline"
      >
        <span className="text-3xl font-semibold leading-none tracking-[-0.035em] md:text-5xl">
          {title}
        </span>
        <span className="label">
          <span className="block">{description}</span>
          <span className="block text-quiet">{meta}</span>
        </span>
      </Link>
    </li>
  );
}
