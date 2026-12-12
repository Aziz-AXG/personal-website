import { ScrambleText } from "@/components/fx/scramble-text";

export function SectionHeader({
  index,
  kicker,
  title,
  accent,
  lede,
  aside,
  id,
}: {
  index: string;
  kicker: string;
  title: string;
  accent?: string;
  lede?: string;
  aside?: React.ReactNode;
  id: string;
}) {
  return (
    <header className="sec-head" data-reveal>
      <span className="sec-head__ghost" aria-hidden="true">
        {index}
      </span>
      <div className="sec-head__meta">
        <span className="sec-head__idx">{index}</span>
        <span className="sec-head__kicker">{kicker}</span>
        <span className="sec-head__rule" aria-hidden="true" />
      </div>
      <div className="sec-head__row">
        <div>
          <h2 className="sec-head__title" id={id}>
            <ScrambleText text={title} />
            {accent ? (
              <>
                {" "}
                <em>
                  <ScrambleText text={accent} delay={180} />
                </em>
              </>
            ) : null}
          </h2>
          {lede ? <p className="sec-head__lede">{lede}</p> : null}
        </div>
        {aside ? <div className="sec-head__aside">{aside}</div> : null}
      </div>
    </header>
  );
}
