interface RailSectionProps {
  title: string;
  children: React.ReactNode;
}

export function RailSection({ title, children }: RailSectionProps) {
  return (
    <section className="split border-b px-4 last:border-b-0">
      <h2 className="label pt-4 md:border-r md:pb-4">{title}</h2>
      <div className="pb-12 md:pl-4 md:pt-4">{children}</div>
    </section>
  );
}
