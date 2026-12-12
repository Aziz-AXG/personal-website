import { ArrowDownRight, ArrowUpRight, GraduationCap } from "lucide-react";
import { SectionHeader } from "@/components/ui/section-header";
import { formatMonth } from "@/lib/time";
import { toneFor } from "@/lib/career";
import { ExperienceTimeline } from "./experience-timeline";
import type { Project } from "./project-database";
import { Tenure } from "./career-stat";

export type Module = {
  name: string;
  venture: string;
  status: string;
};

export type Position = {
  id: string;
  code: string;
  company: string;
  /** One-line description of the company. */
  about?: string;
  role: string;
  start: string;
  end: string | null;
  summary: string;
  highlights: string[];
  /** Named pieces of work delivered under the contract. */
  modules?: Module[];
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
  projects,
  serverNow,
}: {
  positions: Position[];
  education: Education[];
  projects: Project[];
  serverNow: string;
}) {
  const builds = projects.map((project) => ({
    id: project.id,
    name: project.name,
    createdAt: project.createdAt,
    complexity: project.complexity,
    featured: project.featured,
    category: project.category,
  }));

  const tracks = [...positions]
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((position) => ({
      id: position.id,
      label:
        position.company === "Independent" ? "Freelance" : position.company,
      sub: position.role,
      start: position.start,
      end: position.end,
      modules: position.modules ?? [],
    }));
  const tones = new Map(
    tracks.map((track, index) => [track.id, toneFor(index)]),
  );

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
          lede="Every contract on one continuous line, with each project I logged plotted where it shipped. Select a build on the track to open its log."
        />

        <ExperienceTimeline
          builds={builds}
          serverNow={serverNow}
          tracks={tracks}
        />

        <ol className="jobs">
          {positions.map((position, index) => {
            const active = position.end === null;
            return (
              <li
                className={`job job--${tones.get(position.id) ?? "cyan"}${active ? " job--active" : ""}`}
                data-reveal
                id={`contract-${position.id}`}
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
                      {position.about ? (
                        <span className="job__about"> · {position.about}</span>
                      ) : null}
                    </p>
                    <h3 className="job__role" id={`job-${position.id}`}>
                      {position.role}
                    </h3>
                    <ul className="job__list">
                      {position.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    {position.modules?.length ? (
                      <div className="jmods">
                        <p className="job__tag-label">
                          Modules built · {position.modules.length}
                        </p>
                        <ul className="jmods__grid">
                          {position.modules.map((module, moduleIndex) => (
                            <li
                              className={
                                module.status === "Shipped"
                                  ? "jmod jmod--shipped"
                                  : "jmod"
                              }
                              key={module.name}
                              style={
                                { "--m": moduleIndex } as React.CSSProperties
                              }
                            >
                              <span className="jmod__venture">
                                {module.venture}
                              </span>
                              <span className="jmod__name">{module.name}</span>
                              <span className="jmod__status">
                                {module.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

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
