"use client";

import { useEffect } from "react";
import { onBooted } from "@/lib/boot";

/**
 * Adds `is-in` to every [data-reveal] element the first time it enters the
 * viewport. Hidden-until-revealed styles only apply under html.js, so the page
 * is fully visible without JavaScript.
 */
export function RevealObserver() {
  useEffect(() => {
    let observer: IntersectionObserver | null = null;

    const stopWaiting = onBooted(() => {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-in");
            observer?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      document
        .querySelectorAll("[data-reveal]:not(.is-in)")
        .forEach((element) => observer?.observe(element));
    });

    return () => {
      stopWaiting();
      observer?.disconnect();
    };
  }, []);

  return null;
}
