"use client";

import { CountUp } from "@/components/fx/count-up";
import { useNowMonth } from "@/lib/use-now";
import { formatSpan, monthsInclusive } from "@/lib/time";

/** Whole years since `start` ("4+" when part-way into a year). */
export function YearsSince({
  start,
  serverNow,
  delay,
}: {
  start: string;
  serverNow: string;
  delay?: number;
}) {
  const now = useNowMonth(serverNow);
  const months = monthsInclusive(start, now);
  const years = Math.floor(months / 12);
  return (
    <>
      <CountUp delay={delay} value={years} />
      {months % 12 ? <sup>+</sup> : null}
    </>
  );
}

/** LinkedIn-style tenure, e.g. "4 yrs 8 mos". `end` null means present. */
export function Tenure({
  start,
  end,
  serverNow,
}: {
  start: string;
  end: string | null;
  serverNow: string;
}) {
  const now = useNowMonth(serverNow);
  return <>{formatSpan(monthsInclusive(start, end ?? now))}</>;
}
