"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  ArrowUpRight,
  BookOpenText,
  LockKeyhole,
  Plus,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import { ScrambleText } from "@/components/fx/scramble-text";
import { GithubIcon } from "@/components/ui/brand-icons";
import { formatIsoMonth } from "@/lib/time";
import { OPEN_PROJECT_EVENT, type OpenProjectDetail } from "@/lib/events";

export type Project = {
  id: string;
  name: string;
  description: string;
  summary: string;
  technologies: string[];
  projectType: string;
  complexity: string;
  repoUrl: string | null;
  website: string | null;
  createdAt: string;
  visibility: string;
  featured: boolean;
  category: string;
};

const CATEGORIES = [
  { id: "All", label: "All" },
  { id: "Node", label: "Node" },
  { id: "Next/React", label: "Next / React" },
  { id: "Expo/Mobile", label: "Expo / Mobile" },
  { id: "CLI/Utility", label: "CLI / Utility" },
];

const PAGE_SIZE = 6;
const TECH_PREVIEW = 4;

const TIERS: Record<string, number> = {
  beginner: 1,
  intermediate: 2,
  "intermediate-advanced": 3,
  advanced: 4,
};

function isPublic(project: Project) {
  return project.visibility.trim().toLowerCase() === "public";
}

function TierPips({ complexity }: { complexity: string }) {
  const level = TIERS[complexity.toLowerCase()] ?? 2;
  return (
    <span className="tier" title={`Complexity: ${complexity}`}>
      <span className="tier__label">Tier</span>
      <span className="tier__pips" aria-hidden="true">
        {[1, 2, 3, 4].map((pip) => (
          <i className={pip <= level ? "on" : undefined} key={pip} />
        ))}
      </span>
      <span className="sr-only">{complexity}</span>
    </span>
  );
}

export function ProjectDatabase({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState<"desc" | "asc">("desc");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const counts = useMemo(() => {
    const result: Record<string, number> = { All: projects.length };
    for (const project of projects) {
      result[project.category] = (result[project.category] ?? 0) + 1;
    }
    return result;
  }, [projects]);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects
      .filter((project) => category === "All" || project.category === category)
      .filter((project) => {
        if (!needle) return true;
        return [
          project.name,
          project.description,
          project.projectType,
          ...project.technologies,
        ].some((field) => field.toLowerCase().includes(needle));
      })
      .sort((a, b) => {
        const diff =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return direction === "asc" ? diff : -diff;
      });
  }, [category, direction, projects, query]);

  const shown = matches.slice(0, visibleCount);
  const remaining = Math.max(matches.length - visibleCount, 0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
  }, [selected]);

  // The career track plots every project and can open any of their logs.
  useEffect(() => {
    const open = (event: Event) => {
      const { id } = (event as CustomEvent<OpenProjectDetail>).detail;
      const project = projects.find((item) => item.id === id);
      if (project) setSelected(project);
    };
    window.addEventListener(OPEN_PROJECT_EVENT, open);
    return () => window.removeEventListener(OPEN_PROJECT_EVENT, open);
  }, [projects]);

  function resetPaging() {
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <div className="db">
      <div className="db__controls" data-reveal>
        <label className="db__search">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search projects</span>
          <input
            autoComplete="off"
            onChange={(event) => {
              setQuery(event.target.value);
              resetPaging();
            }}
            placeholder="grep tRPC, Expo, CLI…"
            spellCheck={false}
            type="search"
            value={query}
          />
          {query ? (
            <button
              aria-label="Clear search"
              className="db__clear"
              onClick={() => {
                setQuery("");
                resetPaging();
              }}
              type="button"
            >
              <X size={14} />
            </button>
          ) : null}
        </label>

        <div
          className="db__filters"
          role="group"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((item) => (
            <button
              aria-pressed={category === item.id}
              className="db__filter"
              key={item.id}
              onClick={() => {
                setCategory(item.id);
                resetPaging();
              }}
              type="button"
            >
              {item.label}
              <span>{String(counts[item.id] ?? 0).padStart(2, "0")}</span>
            </button>
          ))}
        </div>

        <button
          className="db__sort"
          onClick={() => {
            setDirection(direction === "desc" ? "asc" : "desc");
            resetPaging();
          }}
          type="button"
        >
          {direction === "desc" ? (
            <ArrowDownWideNarrow size={16} aria-hidden="true" />
          ) : (
            <ArrowUpNarrowWide size={16} aria-hidden="true" />
          )}
          {direction === "desc" ? "Newest first" : "Oldest first"}
        </button>
      </div>

      <p className="db__status" aria-live="polite">
        <span>
          Showing <strong>{shown.length}</strong> / {matches.length} records
        </span>
        <span aria-hidden="true">
          {category === "All" ? "*" : category} ·{" "}
          {direction === "desc" ? "DESC" : "ASC"}
        </span>
      </p>

      {matches.length ? (
        <ol className="db__grid" data-reveal>
          {shown.map((project, index) => {
            const open = isPublic(project);
            const extraTech = project.technologies.length - TECH_PREVIEW;
            return (
              <li
                className={project.featured ? "shard shard--featured" : "shard"}
                data-tilt
                key={project.id}
                style={
                  {
                    "--d": `${(index % PAGE_SIZE) * 70}ms`,
                  } as React.CSSProperties
                }
              >
                <article
                  className="shard__shell"
                  aria-labelledby={`shard-${project.id}`}
                >
                  <div className="shard__top">
                    <span className="shard__idx">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    <time className="shard__date" dateTime={project.createdAt}>
                      {formatIsoMonth(project.createdAt)}
                    </time>
                    {project.featured ? (
                      <span className="shard__flag">
                        <Star size={11} aria-hidden="true" /> Priority
                      </span>
                    ) : null}
                    <span
                      className={
                        open ? "shard__vis" : "shard__vis shard__vis--locked"
                      }
                    >
                      {open ? "Public" : "Encrypted"}
                    </span>
                  </div>

                  <h3 className="shard__title" id={`shard-${project.id}`}>
                    {project.name}
                  </h3>
                  <p className="shard__type">{project.projectType}</p>
                  <p className="shard__desc">{project.description}</p>

                  <ul className="shard__techs" aria-label="Technologies">
                    {project.technologies.slice(0, TECH_PREVIEW).map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                    {extraTech > 0 ? (
                      <li className="shard__more">+{extraTech}</li>
                    ) : null}
                  </ul>

                  <div className="shard__foot">
                    <TierPips complexity={project.complexity} />
                    <div className="shard__actions">
                      <button
                        aria-label={`Read the full ${project.name} log`}
                        className="shard__read"
                        onClick={() => setSelected(project)}
                        type="button"
                      >
                        <BookOpenText size={15} aria-hidden="true" />
                        Read log
                      </button>
                      {open && project.repoUrl ? (
                        <a
                          aria-label={`${project.name} source on GitHub`}
                          className="shard__icon"
                          href={project.repoUrl}
                          rel="noopener noreferrer"
                          target="_blank"
                          title="Source on GitHub"
                        >
                          <GithubIcon size={16} />
                        </a>
                      ) : (
                        <span
                          aria-label="Private repository"
                          className="shard__icon shard__icon--locked"
                          role="img"
                          title="Private repository"
                        >
                          <LockKeyhole size={15} aria-hidden="true" />
                        </span>
                      )}
                      {project.website ? (
                        <a
                          aria-label={`${project.name} live site`}
                          className="shard__icon"
                          href={project.website}
                          rel="noopener noreferrer"
                          target="_blank"
                          title="Live site"
                        >
                          <ArrowUpRight size={17} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="db__empty">
          <RotateCcw size={18} aria-hidden="true" />
          <span>
            No project shards matched. Try another filter or search term.
          </span>
          <button
            className="db__filter"
            onClick={() => {
              setQuery("");
              setCategory("All");
              resetPaging();
            }}
            type="button"
          >
            Reset query
          </button>
        </div>
      )}

      {remaining > 0 ? (
        <div className="db__more">
          <button
            className="btn btn--ghost"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            type="button"
          >
            <Plus size={16} aria-hidden="true" />
            <span>Load more</span>
            <span className="db__queued">{remaining} queued</span>
          </button>
        </div>
      ) : null}

      <dialog
        aria-labelledby="viewer-title"
        className="viewer"
        onCancel={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setSelected(null);
        }}
        onClose={() => setSelected(null)}
        ref={dialogRef}
      >
        {selected ? (
          <div className="viewer__shell" key={selected.id}>
            <header className="viewer__head">
              <div>
                <p className="viewer__cmd">
                  read ./shards/{selected.id} --full
                </p>
                <h3 className="viewer__title" id="viewer-title">
                  <ScrambleText text={selected.name} duration={600} />
                </h3>
              </div>
              <button
                aria-label="Close project log"
                className="viewer__close"
                onClick={() => setSelected(null)}
                type="button"
              >
                <X size={20} />
              </button>
            </header>

            <dl className="viewer__meta">
              <div>
                <dt>Logged</dt>
                <dd>{formatIsoMonth(selected.createdAt)}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{selected.category}</dd>
              </div>
              <div>
                <dt>Complexity</dt>
                <dd>{selected.complexity}</dd>
              </div>
              <div>
                <dt>Access</dt>
                <dd className={isPublic(selected) ? "is-open" : "is-locked"}>
                  {isPublic(selected) ? "Public" : "Encrypted"}
                </dd>
              </div>
            </dl>

            <p className="viewer__type">{selected.projectType}</p>

            {(isPublic(selected) && selected.repoUrl) || selected.website ? (
              <div className="viewer__links">
                {isPublic(selected) && selected.repoUrl ? (
                  <a
                    className="btn btn--ghost btn--sm"
                    href={selected.repoUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <GithubIcon size={16} />
                    <span>Source</span>
                  </a>
                ) : null}
                {selected.website ? (
                  <a
                    className="btn btn--primary btn--sm"
                    href={selected.website}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    <span>Visit</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            ) : null}

            <div className="viewer__section">
              <h4>Overview</h4>
              <p>{selected.description}</p>
            </div>
            <div className="viewer__section">
              <h4>Full log</h4>
              <p>{selected.summary}</p>
            </div>
            <div className="viewer__section">
              <h4>Tech</h4>
              <ul className="viewer__techs">
                {selected.technologies.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
