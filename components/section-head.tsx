// The opening row of every section: its number, its title at full size, and one line beside it.
export function SectionHead({ number, id, title, children }: { number: string; id: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="section-head">
      <p className="section-head__number label" aria-hidden="true">
        ({number})
      </p>
      <h2 id={id} className="section-title" data-reveal>
        {title}
      </h2>
      {children ? (
        <p className="section-head__aside" data-reveal="2">
          {children}
        </p>
      ) : null}
    </header>
  );
}
