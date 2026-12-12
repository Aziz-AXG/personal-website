import { useSyncExternalStore } from "react";
import { monthKey } from "./time";

/*
 * Client hooks for time-dependent UI. Both use useSyncExternalStore so the
 * hydration pass reuses the server value and React re-renders with the live
 * value right after, without a hydration mismatch.
 */

const noopSubscribe = () => () => {};

/** Current "YYYY-MM" month. `serverNow` is the month the page was rendered in. */
export function useNowMonth(serverNow: string): string {
  return useSyncExternalStore(
    noopSubscribe,
    () => monthKey(new Date()),
    () => serverNow,
  );
}

const baghdadFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Baghdad",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function subscribeEverySecond(callback: () => void) {
  const id = window.setInterval(callback, 1000);
  return () => window.clearInterval(id);
}

/** Live HH:MM:SS in Baghdad, "--:--:--" until hydrated. */
export function useBaghdadTime(): string {
  return useSyncExternalStore(
    subscribeEverySecond,
    () => baghdadFormatter.format(Date.now()),
    () => "--:--:--",
  );
}
