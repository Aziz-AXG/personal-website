"use client";

import { useBaghdadTime } from "@/lib/use-now";

export function LiveClock({ className }: { className?: string }) {
  const time = useBaghdadTime();
  return (
    <time className={className} suppressHydrationWarning>
      {time}
    </time>
  );
}
