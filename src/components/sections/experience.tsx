import { ArrowDownRight, ArrowUpRight, GraduationCap } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { formatMonth } from "@/lib/time";
import { ExperienceTimeline } from "./experience-timeline";
import { Tenure } from "./career-stat";

export type Position = {
  id: string;
  code: string;
  company: string;
  role: string;
  start: string;
  end: string | null;
  summary: string;
  highlights: string[];
  tagLabel: string;
  tags: string[];
  links?: { label: string; url: string }[];
  stack: string[];
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  years: string;
};

export function Experience({
  positions,
  education,
  serverNow,
}: {
  positions: Position[];
  education: Education[];
  serverNow: string;
}) {
  const tracks = [...positions]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((position) => ({
      id: position.id,
      label:
        position.company === "Independent" ? "Freelance" : position.company,
      sub: position.role,
      start: position.start,
      end: position.end,
    }));

  return (
    <section
      aria-labelledby="experience-title"
      className="section experience"
      id="experience"
    >
      <div className="container">
        <SectionHeader
          id="experience-title"
          index="02"
          kicker="career.log --verified"
          title="Work"
          accent="history"
          lede="Where I've shipped and for how long. Durations update on their own, so the counter keeps running on the current role."
        />

        <ExperienceTimeline tracks={tracks} serverNow={serverNow} />

        <ol className="jobs">
          {positions.map((position, index) => {
            const active = position.end === null;
            return (
              <li
                className={active ? "job job--active" : "job"}
                data-reveal
                key={position.id}
                style={{ "--d": `${index * 90}ms` } as React.CSSProperties}
              >
                <article
                  className="job__shell"
                  aria-labelledby={`job-${position.id}`}
                >
                  <div className="job__rail">
                    <span className={active ? "status status--live" : "status"}>
                      <i aria-hidden="true" />
                      {active ? "Active contract" : "Completed"}
                    </span>
                    <p className="job__range">
                      <time dateTime={position.start}>
                        {formatMonth(position.start)}
                      </time>
                      <span aria-hidden="true"> → </span>
                      <span className="sr-only"> to </span>
                      {position.end ? (
                        <time dateTime={position.end}>
                          {formatMonth(position.end)}
                        </time>
                      ) : (
                        <span>Present</span>
                      )}
                    </p>
                    <p className="job__tenure">
                      <Tenure
                        start={position.start}
                        end={position.end}
                        serverNow={serverNow}
                      />
                    </p>
                    <span className="job__code" aria-hidden="true">
                      {position.code}
                    </span>
                  </div>

                  <div className="job__body">
                    <p className="job__company">
                      {position.company === "Independent"
                        ? "Independent · Freelance"
                        : position.company}
                    </p>
                    <h3 className="job__role" id={`job-${position.id}`}>
                      {position.role}
                    </h3>
                    <ul className="job__list">
                      {position.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <div className="job__meta">
                      <div className="job__tags">
                        <span className="job__tag-label">
                          {position.tagLabel}
                        </span>
                        {position.tags.map((tag) => (
                          <span className="chip chip--hot" key={tag}>
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="job__tags">
                        <span className="job__tag-label">Stack</span>
                        {position.stack.map((tech) => (
                          <span className="chip" key={tech}>
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {position.links?.length ? (
                      <div className="job__links">
                        {position.links.map((link) => (
                          <a
                            className="link-arrow"
                            href={link.url}
                            key={link.url}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {link.label}
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </a>
                        ))}
                        <a className="link-arrow" href="#worklog">
                          More in the project log
                          <ArrowDownRight size={15} aria-hidden="true" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        {education.map((item) => (
          <div className="edu" data-reveal key={item.id}>
            <span className="edu__icon" aria-hidden="true">
              <GraduationCap size={22} />
            </span>
            <div>
              <p className="edu__label">Training module</p>
              <p className="edu__degree">{item.degree}</p>
            </div>
            <p className="edu__school">{item.school}</p>
            <p className="edu__years">{item.years}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
