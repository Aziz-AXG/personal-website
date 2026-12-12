"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { CountUp } from "@/components/fx/count-up";
import { toneFor } from "@/lib/career";
import { prefersReducedMotion } from "@/lib/boot";
import { openProject } from "@/lib/events";
import { useNowMonth } from "@/lib/use-now";
import {
  formatIsoMonth,
  formatMonth,
  formatSpan,
  monthIndex,
  monthsInclusive,
} from "@/lib/time";

export type Track = {
  id: string;
  label: string;
  sub: string;
  start: string;
  end: string | null;
  /** Named work delivered under the contract, stacked over its segment. */
  modules: { name: string; venture: string; status: string }[];
};

export type Build = {
  id: string;
  name: string;
  createdAt: string;
  complexity: string;
  featured: boolean;
  category: string;
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/** Months of open track drawn past the live edge. */
const RUNWAY = 4;
const TIERS: Record<string, number> = {
  beginner: 1,
  intermediate: 2,
  "intermediate-advanced": 3,
  advanced: 4,
};

/** Fractional month index of an ISO timestamp (UTC), e.g. mid-March 2024. */
function monthPoint(value: string): number {
  const date = new Date(value);
  const days = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  return (
    date.getUTCFullYear() * 12 +
    date.getUTCMonth() +
    (date.getUTCDate() - 1) / days
  );
}

/** Scroll to a contract card and flash it. */
function showContract(id: string) {
  const card = document.getElementById(`contract-${id}`);
  if (!card) return;
  card.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
  card.classList.remove("is-pinged");
  // Restart the flash animation if it is already running.
  void card.offsetWidth;
  card.classList.add("is-pinged");
  window.setTimeout(() => card.classList.remove("is-pinged"), 1600);
}

/**
 * One continuous career line. Contracts are consecutive segments, so a short
 * contract after a long freelance run reads as the next stretch of the same
 * road rather than an empty lane. Every logged build is plotted above the
 * line by launch month, with height by complexity; clicking one opens its log.
 */
export function ExperienceTimeline({
  tracks,
  builds,
  serverNow,
}: {
  tracks: Track[];
  builds: Build[];
  serverNow: string;
}) {
  const now = useNowMonth(serverNow);
  // Roving tab stop for the build ticks (one Tab stop, arrows move within).
  const [focusIndex, setFocusIndex] = useState<number | null>(null);
  const nowIndex = monthIndex(now);
  const sorted = [...tracks].sort((a, b) => a.start.localeCompare(b.start));

  const rangeStart = sorted.length ? monthIndex(sorted[0].start) : nowIndex;
  const lastEnd = sorted.reduce(
    (max, track) => Math.max(max, track.end ? monthIndex(track.end) : nowIndex),
    rangeStart,
  );
  // Exclusive month boundaries: the line runs up to the end of this month.
  const liveEdge = Math.max(lastEnd, nowIndex) + 1;
  const rangeEnd = liveEdge + RUNWAY;
  const span = rangeEnd - rangeStart;
  const at = (index: number) => (index - rangeStart) / span;

  const segments = sorted.map((track, index) => {
    const from = monthIndex(track.start);
    const ownEnd = (track.end ? monthIndex(track.end) : nowIndex) + 1;
    const next = sorted[index + 1];
    // A hand-off month counts for both contracts; draw it on the newer one.
    const to = next ? Math.min(ownEnd, monthIndex(next.start)) : ownEnd;
    return {
      ...track,
      from,
      to,
      tone: toneFor(index),
      duration: formatSpan(monthsInclusive(track.start, track.end ?? now)),
    };
  });

  // Breaks between contracts. Time after the last one is drawn as the open
  // runway instead, since that's where the next contract goes.
  const gaps: { from: number; to: number }[] = [];
  let cursor = rangeStart;
  for (const segment of segments) {
    if (segment.from > cursor) gaps.push({ from: cursor, to: segment.from });
    cursor = Math.max(cursor, segment.to);
  }
  const runwayFrom = Math.min(cursor, liveEdge);

  const plotted = builds
    .map((build) => ({
      ...build,
      x: at(monthPoint(build.createdAt)),
      tier: TIERS[build.complexity.toLowerCase()] ?? 2,
    }))
    .filter((build) => build.x >= 0 && build.x <= 1)
    .sort((a, b) => a.x - b.x);

  // Contract modules have no individual dates, so they stack in one column
  // over their contract instead of claiming a spot on the time axis.
  const stacked = segments.flatMap((segment) =>
    segment.modules.map((module, slot) => ({
      ...module,
      contract: segment.id,
      label: segment.label,
      tone: segment.tone,
      slot,
      count: segment.modules.length,
      x: at((segment.from + segment.to) / 2),
      w: (segment.to - segment.from) / span,
    })),
  );

  const years: { year: number; from: number; to: number; count: number }[] = [];
  for (let year = Math.floor(rangeStart / 12); year * 12 < liveEdge; year++) {
    years.push({
      year,
      from: Math.max(year * 12, rangeStart),
      to: Math.min((year + 1) * 12, liveEdge),
      count: plotted.filter(
        (build) => new Date(build.createdAt).getUTCFullYear() === year,
      ).length,
    });
  }

  const firstYear = Math.floor(rangeStart / 12);
  const lastYear = Math.floor((liveEdge - 1) / 12);

  return (
    <div className="tl" data-reveal>
      <div className="tl__head">
        <p className="tl__title">
          <span>Career track</span>
          <span className="tl__span">
            {firstYear} <ArrowRight size={12} aria-hidden="true" /> {lastYear}
          </span>
        </p>
        <dl className="tl__kpis">
          <div>
            <dt>Uptime</dt>
            <dd>{formatSpan(monthsInclusive(sorted[0]?.start ?? now, now))}</dd>
          </div>
          <div>
            <dt>Contracts</dt>
            <dd>
              <CountUp pad={2} value={segments.length} />
            </dd>
          </div>
          <div>
            <dt>Builds logged</dt>
            <dd>
              <CountUp duration={1600} pad={2} value={plotted.length} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="tl__stage">
        <div className="tl__bands" aria-hidden="true">
          {segments.map((segment) => (
            <span
              className={`tl__band tl__band--${segment.tone}`}
              key={segment.id}
              style={
                {
                  "--x": at(segment.from),
                  "--w": (segment.to - segment.from) / span,
                } as Vars
              }
            />
          ))}
          {years.slice(1).map((year) => (
            <span
              className="tl__grid"
              key={year.year}
              style={{ "--x": at(year.from) } as Vars}
            />
          ))}
        </div>

        <div
          aria-label="Builds by launch date. Arrow keys move between them; Enter opens the log."
          aria-orientation="horizontal"
          className="tl__plot"
          onKeyDown={(event) => {
            const buttons = Array.from(
              event.currentTarget.querySelectorAll<HTMLButtonElement>("button"),
            );
            const index = buttons.indexOf(
              document.activeElement as HTMLButtonElement,
            );
            if (index < 0) return;
            const target =
              event.key === "ArrowRight" || event.key === "ArrowDown"
                ? Math.min(index + 1, buttons.length - 1)
                : event.key === "ArrowLeft" || event.key === "ArrowUp"
                  ? Math.max(index - 1, 0)
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? buttons.length - 1
                      : -1;
            if (target < 0) return;
            event.preventDefault();
            setFocusIndex(target);
            buttons[target].focus();
          }}
          role="toolbar"
        >
          {plotted.map((build, index) => (
            <button
              aria-label={`${build.name}, ${formatIsoMonth(build.createdAt)}. Open project log`}
              className={
                build.featured ? "tl__tick tl__tick--featured" : "tl__tick"
              }
              key={build.id}
              onClick={() => openProject(build.id)}
              style={{ "--x": build.x, "--h": build.tier / 4 } as Vars}
              onFocus={() => setFocusIndex(index)}
              tabIndex={index === (focusIndex ?? plotted.length - 1) ? 0 : -1}
              type="button"
            >
              <i />
              <span
                className={
                  build.x < 0.14
                    ? "tl__tip tl__tip--start"
                    : build.x > 0.86
                      ? "tl__tip tl__tip--end"
                      : "tl__tip"
                }
              >
                <strong>{build.name}</strong>
                <span>
                  {formatIsoMonth(build.createdAt)} · {build.category}
                </span>
              </span>
            </button>
          ))}
          {stacked.map((module, offset) => {
            const index = plotted.length + offset;
            return (
              <button
                aria-label={`${module.label}: ${module.name}, ${module.venture}. ${module.status}. Show contract`}
                className={
                  module.status === "Shipped"
                    ? `tl__mod tl__mod--shipped tl__mod--${module.tone}`
                    : `tl__mod tl__mod--${module.tone}`
                }
                key={`${module.contract}-${module.name}`}
                onClick={() => showContract(module.contract)}
                onFocus={() => setFocusIndex(index)}
                style={
                  {
                    "--x": module.x,
                    "--w": module.w,
                    "--slot": module.slot,
                    "--count": module.count,
                  } as Vars
                }
                tabIndex={index === focusIndex ? 0 : -1}
                type="button"
              >
                <span
                  className={
                    module.x > 0.86 ? "tl__tip tl__tip--end" : "tl__tip"
                  }
                >
                  <strong>{module.name}</strong>
                  <span>
                    {module.label} · {module.venture} · {module.status}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          aria-hidden="true"
          className="tl__line"
          style={{ "--edge": at(liveEdge) } as Vars}
        >
          {segments.map((segment) => (
            <span
              className={`tl__seg tl__seg--${segment.tone}`}
              key={segment.id}
              style={
                {
                  "--x": at(segment.from),
                  "--w": (segment.to - segment.from) / span,
                } as Vars
              }
            />
          ))}
          {gaps.map((gap) => (
            <span
              className="tl__gap"
              key={gap.from}
              style={
                {
                  "--x": at(gap.from),
                  "--w": (gap.to - gap.from) / span,
                } as Vars
              }
            />
          ))}
          <span
            className="tl__runway"
            style={
              {
                "--x": at(runwayFrom),
                "--w": (rangeEnd - runwayFrom) / span,
              } as Vars
            }
          />
        </div>

        <span
          aria-hidden="true"
          className="tl__now"
          style={{ "--x": at(liveEdge) } as Vars}
        >
          <span>Now</span>
        </span>

        <div className="tl__sweep" aria-hidden="true">
          <span />
        </div>

        <ol className="tl__years" aria-hidden="true">
          {years.map((year) => (
            <li
              key={year.year}
              style={
                {
                  "--x": at(year.from),
                  "--w": (year.to - year.from) / span,
                } as Vars
              }
            >
              <strong>{year.year}</strong>
              <span>
                {String(year.count).padStart(2, "0")}
                <span className="tl__years-unit">
                  {" "}
                  build{year.count === 1 ? "" : "s"}
                </span>
              </span>
            </li>
          ))}
        </ol>

        <ol className="tl__callouts">
          {segments.map((segment) => {
            const center = at((segment.from + segment.to) / 2);
            return (
              <li
                className={
                  center > 0.55
                    ? `tl__callout tl__callout--end tl__callout--${segment.tone}`
                    : `tl__callout tl__callout--${segment.tone}`
                }
                key={segment.id}
                style={
                  {
                    "--x": at(segment.from),
                    "--w": (segment.to - segment.from) / span,
                  } as Vars
                }
              >
                <div className="tl__callout-text">
                  <p>
                    <strong>{segment.label}</strong>
                    <span className="tl__callout-dur">{segment.duration}</span>
                  </p>
                  <p className="tl__callout-sub">
                    {segment.sub} · {formatMonth(segment.start)} →{" "}
                    {segment.end ? formatMonth(segment.end) : "Present"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <a className="tl__next" href="#contact">
          <span>Next contract</span>
          <strong>Open slot</strong>
          <ArrowRight size={13} aria-hidden="true" />
        </a>
      </div>

      <ul className="tl__legend" aria-label="Legend">
        <li>
          <i className="tl__key tl__key--featured" aria-hidden="true" />
          Priority build
        </li>
        <li>
          <i className="tl__key" aria-hidden="true" />
          Build
        </li>
        <li>
          <i className="tl__key tl__key--height" aria-hidden="true" />
          Height = complexity
        </li>
        {stacked.length ? (
          <li>
            <i className="tl__key tl__key--module" aria-hidden="true" />
            Contract module
          </li>
        ) : null}
        <li className="tl__legend-hint">Select a marker to open it</li>
      </ul>
    </div>
  );
}
