interface PageIntroProps {
  label: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}

/** Top of every inner page: facts in the rail, one large statement beside them. */
export function PageIntro({ label, children, aside }: PageIntroProps) {
  return (
    <header className="split border-b px-4">
      <div className="label pt-4 md:border-r md:pb-4">
        <p>{label}</p>
        {aside}
      </div>
      <div className="pb-16 md:pb-32 md:pl-4 md:pt-4">
        <h1 className="statement max-w-[22ch]">{children}</h1>
      </div>
    </header>
  );
}
