import { ArrowDownRight, RadioTower } from "lucide-react";
import { Skyline } from "@/components/fx/skyline";
import { Barcode } from "@/components/fx/barcode";
import { CountUp } from "@/components/fx/count-up";
import { ScrambleText } from "@/components/fx/scramble-text";
import { YearsSince } from "./career-stat";

type Attribute = { label: string; level: number };

/** Hero stats count up as their entrance animation lands. */
const STAT_DELAY = 750;

export type HeroProps = {
  profile: {
    name: string;
    handle: string;
    title: string;
    headline: string;
    location: string;
    coordinates: string;
    statusLines: string[];
    languages: { name: string; level: string }[];
  };
  current: { role: string; company: string; summary: string } | null;
  availability: string;
  education: { degree: string; school: string } | null;
  careerStart: string;
  serverNow: string;
  attributes: Attribute[];
  stats: { projects: number; openSource: number; ventures: number };
};

export function Hero({
  profile,
  current,
  availability,
  education,
  careerStart,
  serverNow,
  attributes,
  stats,
}: HeroProps) {
  const [first, middle, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <section id="boot" className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__glow" />
        <div className="hero__dots" />
        <div className="hero__arabic" lang="ar" dir="rtl">
          عزيز
        </div>
        <div className="hero__sky">
          <Skyline className="hero__skyline" />
        </div>
        <div className="hero__rain" />
        <div className="hero__fade" />
      </div>

      <div className="container hero__inner">
        <div className="hero__main">
          <div
            className="hero__tags"
            data-enter
            style={{ "--i": 0 } as React.CSSProperties}
          >
            <span className="pill pill--online">
              <RadioTower size={14} aria-hidden="true" />
              Signal online
            </span>
            <span className="hero__tag">ID://AXG-0x7F3A</span>
            <span className="hero__tag hero__tag--hide-sm">
              {profile.coordinates}
            </span>
          </div>

          <p
            className="hero__kicker"
            data-enter
            style={{ "--i": 1 } as React.CSSProperties}
          >
            {profile.title}
          </p>

          <h1 id="hero-title" className="hero__name" aria-label={profile.name}>
            <span
              className="hero__line"
              data-enter
              style={{ "--i": 2 } as React.CSSProperties}
            >
              <span className="glitch" data-text={first}>
                {first}
              </span>
            </span>
            <span
              className="hero__line hero__line--indent"
              data-enter
              style={{ "--i": 3 } as React.CSSProperties}
            >
              <span className="glitch glitch--late" data-text={middle}>
                {middle}
              </span>
            </span>
            {last ? (
              <span
                className="hero__line hero__line--outline"
                data-enter
                style={{ "--i": 4 } as React.CSSProperties}
              >
                {last}
              </span>
            ) : null}
          </h1>

          <p
            className="hero__headline"
            data-enter
            style={{ "--i": 5 } as React.CSSProperties}
          >
            {profile.headline}
          </p>

          <p
            className="hero__now"
            data-enter
            style={{ "--i": 6 } as React.CSSProperties}
          >
            <span className="hero__now-tag">Now</span>
            {current ? (
              <span>
                <strong>{current.role}</strong> at{" "}
                <strong>{current.company}</strong>
                <span className="hero__now-sub"> · {current.summary}</span>
              </span>
            ) : (
              <span>
                <strong>Open channel</strong>
                <span className="hero__now-sub"> · {availability}</span>
              </span>
            )}
          </p>

          <div
            className="hero__ctas"
            data-enter
            style={{ "--i": 7 } as React.CSSProperties}
          >
            <a className="btn btn--primary" href="#worklog">
              <span>Browse projects</span>
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
            <a className="btn btn--ghost" href="#experience">
              <span>Work history</span>
            </a>
          </div>

          <dl
            className="stats"
            data-enter
            style={{ "--i": 8 } as React.CSSProperties}
          >
            <div className="stat">
              <dt>Years in the field</dt>
              <dd>
                <YearsSince
                  delay={STAT_DELAY}
                  serverNow={serverNow}
                  start={careerStart}
                />
              </dd>
            </div>
            <div className="stat">
              <dt>Projects logged</dt>
              <dd>
                <CountUp delay={STAT_DELAY} value={stats.projects} />
              </dd>
            </div>
            <div className="stat">
              <dt>Open-source repos</dt>
              <dd>
                <CountUp delay={STAT_DELAY} value={stats.openSource} />
              </dd>
            </div>
            <div className="stat">
              <dt>Ventures led</dt>
              <dd>
                <CountUp delay={STAT_DELAY} pad={2} value={stats.ventures} />
              </dd>
            </div>
          </dl>
        </div>

        <aside
          className="dossier"
          aria-label="Profile dossier"
          data-enter
          style={{ "--i": 4 } as React.CSSProperties}
        >
          <div className="dossier__frame">
            <div className="dossier__shell">
              <header className="dossier__head">
                <span>Dossier</span>
                <span className="dossier__id">#0x01 · Classified: no</span>
              </header>

              <div className="dossier__ident">
                <div className="dossier__avatar" aria-hidden="true">
                  <span className="dossier__mark">AXG</span>
                  <span className="dossier__scan" />
                </div>
                <dl className="dossier__fields">
                  <div>
                    <dt>Name</dt>
                    <dd>{profile.name}</dd>
                  </div>
                  <div>
                    <dt>Handle</dt>
                    <dd>@{profile.handle}</dd>
                  </div>
                  <div>
                    <dt>Class</dt>
                    <dd>Full-stack operative</dd>
                  </div>
                </dl>
              </div>

              <div className="dossier__block">
                <p className="dossier__label">Attributes</p>
                <ul className="attrs">
                  {attributes.map((attribute) => (
                    <li key={attribute.label}>
                      <span className="attrs__label">{attribute.label}</span>
                      <span
                        className="attrs__bar"
                        style={
                          {
                            "--v": attribute.level / 100,
                          } as React.CSSProperties
                        }
                        aria-hidden="true"
                      />
                      <CountUp
                        className="attrs__value"
                        delay={600}
                        duration={1200}
                        value={attribute.level}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <dl className="dossier__block dossier__grid">
                <div>
                  <dt>Status</dt>
                  <dd className={current ? undefined : "dossier__open"}>
                    {current ? current.company : "Open to projects"}
                  </dd>
                </div>
                <div>
                  <dt>Origin</dt>
                  <dd>{profile.location}</dd>
                </div>
                {education ? (
                  <div>
                    <dt>Education</dt>
                    <dd>{education.degree.replace("B.Sc. in ", "B.Sc. ")}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Languages</dt>
                  <dd>
                    {profile.languages
                      .map((language) =>
                        language.level === "Native"
                          ? `${language.name} (native)`
                          : language.name,
                      )
                      .join(" · ")}
                  </dd>
                </div>
              </dl>

              <div className="dossier__block dossier__log">
                {profile.statusLines.map((line, index) => (
                  <p key={line}>
                    <span>[{String(index + 1).padStart(2, "0")}]</span>{" "}
                    <ScrambleText
                      delay={900 + index * 260}
                      duration={900}
                      text={line}
                    />
                  </p>
                ))}
                <p className="dossier__cursor" aria-hidden="true">
                  <span>&gt;</span> _
                </p>
              </div>

              <footer className="dossier__foot">
                <Barcode
                  value={`AXG-${profile.handle}`}
                  className="dossier__barcode"
                />
                <span>AXG-7F3A-BGD</span>
              </footer>
            </div>
          </div>
        </aside>
      </div>

      <a
        className="hero__scroll"
        href="#experience"
        aria-label="Scroll to experience"
      >
        <span>Scroll</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
