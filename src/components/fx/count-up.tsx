"use client";

import { useEffect, useRef } from "react";
import { onEachBoot, prefersReducedMotion } from "@/lib/boot";

/**
 * Counts up to `value` the first time it scrolls into view after boot (and
 * again after a reboot). The server renders the final number, so it reads
 * correctly without JS or with reduced motion.
 */
export function CountUp({
  value,
  pad = 0,
  duration = 1100,
  delay = 0,
  className,
}: {
  value: number;
  pad?: number;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = String(value).padStart(pad, "0");

  useEffect(() => {
    const element = ref.current;
    const node = element?.firstChild;
    if (!element || !(node instanceof Text) || prefersReducedMotion()) return;

    const format = (count: number) => String(count).padStart(pad, "0");

    return onEachBoot(() => {
      let frame = 0;
      let timer = 0;

      const run = () => {
        let begin = 0;
        const tick = (time: number) => {
          if (!begin) begin = time;
          const progress = Math.min((time - begin) / duration, 1);
          const eased = 1 - (1 - progress) ** 3;
          node.nodeValue = format(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      };

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer.disconnect();
          node.nodeValue = format(0);
          timer = window.setTimeout(run, delay);
        },
        { threshold: 0.6 },
      );
      observer.observe(element);

      return () => {
        observer.disconnect();
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        node.nodeValue = text;
      };
    });
  }, [value, pad, duration, delay, text]);

  return (
    <span className={className} ref={ref}>
      {text}
    </span>
  );
}
