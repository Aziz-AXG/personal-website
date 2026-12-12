/** Two crossing "caution tape" marquees. Purely decorative. */
export function Ticker({
  primary,
  secondary,
}: {
  primary: string[];
  secondary: string[];
}) {
  return (
    <div className="ticker" aria-hidden="true">
      <Tape items={secondary} tone="dark" />
      <Tape items={primary} tone="yellow" />
    </div>
  );
}

function Tape({ items, tone }: { items: string[]; tone: "yellow" | "dark" }) {
  // Two copies so the -50% translate loops seamlessly.
  const run = [...items, ...items];
  return (
    <div className={`tape tape--${tone}`}>
      <div className="tape__track">
        {[0, 1].map((copy) => (
          <div className="tape__group" key={copy}>
            {run.map((item, index) => (
              <span className="tape__item" key={`${copy}-${index}`}>
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
