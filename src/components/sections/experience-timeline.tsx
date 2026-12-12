"use client";

import { useNowMonth } from "@/lib/use-now";
import { formatSpan, monthIndex, monthsInclusive } from "@/lib/time";

type Track = {
  id: string;
  label: string;
  sub: string;
  start: string;
  end: string | null;
};

type Vars = React.CSSProperties & Record<`--${string}`, string | number>;

/**
 * Horizontal career track from the first start month to now. Positions are
 * passed to CSS as 0..1 fractions (--x, --w) of the lane width.
 */
export function ExperienceTimeline({
  tracks,
  serverNow,
}: {
  tracks: Track[];
  serverNow: string;
}) {
  const now = useNowMonth(serverNow);
  const nowIndex = monthIndex(now);
  const firstStart = tracks.reduce(
    (min, track) => (track.start < min ? track.start : min),
    now,
  );
  const rangeStart = monthIndex(firstStart);
  // A few months of runway past "now" so the live edge has room to glow.
  const rangeEnd = nowIndex + 5;
  const span = rangeEnd - rangeStart;
  const at = (index: number) => (index - rangeStart) / span;

  const years: number[] = [];
  for (let year = Math.ceil(rangeStart / 12); year * 12 <= rangeEnd; year++) {
    years.push(year);
  }

  return (
    <div className="tl" data-reveal>
      <div className="tl__head">
        <span>Career track</span>
        <span>
          Total uptime{" "}
          <strong>{formatSpan(monthsInclusive(firstStart, now))}</strong>
        </span>
      </div>

      <div className="tl__body">
        <div className="tl__axis" aria-hidden="true">
          {years.map((year) => (
            <span
              className="tl__year"
              key={year}
              style={{ "--x": at(year * 12) } as Vars}
            >
              {year}
            </span>
          ))}
        </div>

        <ol className="tl__rows">
          {tracks.map((track, index) => {
            const startIndex = monthIndex(track.start);
            const endIndex = track.end ? monthIndex(track.end) : nowIndex;
            const active = track.end === null;
            return (
              <li className="tl__row" key={track.id}>
                <div className="tl__label">
                  <strong>{track.label}</strong>
                  <span className="tl__sub">{track.sub}</span>
                  <span className="tl__dur">
                    {formatSpan(monthsInclusive(track.start, track.end ?? now))}
                  </span>
                </div>
                <div className="tl__lane">
                  {years.map((year) => (
                    <span
                      aria-hidden="true"
                      className="tl__grid"
                      key={year}
                      style={{ "--x": at(year * 12) } as Vars}
                    />
                  ))}
                  <span
                    className={active ? "tl__bar tl__bar--active" : "tl__bar"}
                    style={
                      {
                        "--x": at(startIndex),
                        "--w": (endIndex + 1 - startIndex) / span,
                        "--i": index,
                      } as Vars
                    }
                  >
                    <span className="tl__bar-text">
                      {formatSpan(
                        monthsInclusive(track.start, track.end ?? now),
                      )}
                    </span>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <span
          aria-hidden="true"
          className="tl__now"
          style={{ "--x": at(nowIndex + 1) } as Vars}
        >
          <span>Now</span>
        </span>
      </div>
    </div>
  );
}
