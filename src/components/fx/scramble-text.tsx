"use client";

import { useEffect, useRef } from "react";
import { onEachBoot, prefersReducedMotion } from "@/lib/boot";

const GLYPHS = "!<>-_\\/[]{}=+*^?#%ABCDEFX0123456789";

/**
 * Decrypt-style text reveal. The server renders the final text, so it is
 * readable without JS; on the client it scrambles once, the first time it
 * scrolls into view after the boot sequence (and again after a reboot).
 */
export function ScrambleText({
  text,
  className,
  duration = 750,
  delay = 0,
}: {
  text: string;
  className?: string;
  duration?: number;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    const node = element?.firstChild;
    if (!element || !(node instanceof Text) || prefersReducedMotion()) return;

    return onEachBoot(() => {
      let frame = 0;
      let timer = 0;

      const run = () => {
        let begin = 0;
        const tick = (time: number) => {
          if (!begin) begin = time;
          const progress = Math.min((time - begin) / duration, 1);
          const settled = Math.floor(progress * text.length);
          let output = "";
          for (let i = 0; i < text.length; i++) {
            const char = text[i];
            output +=
              i < settled || char === " "
                ? char
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          node.nodeValue = output;
          if (progress < 1) frame = requestAnimationFrame(tick);
          else node.nodeValue = text;
        };
        frame = requestAnimationFrame(tick);
      };

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer.disconnect();
          timer = window.setTimeout(run, delay);
        },
        { threshold: 0.5 },
      );
      observer.observe(element);

      return () => {
        observer.disconnect();
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        node.nodeValue = text;
      };
    });
  }, [text, duration, delay]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
}
