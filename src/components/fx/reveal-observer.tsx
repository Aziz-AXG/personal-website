"use client";

import { useEffect } from "react";
import { onEachBoot } from "@/lib/boot";

/**
 * Adds `is-in` to every [data-reveal] element the first time it enters the
 * viewport. Hidden-until-revealed styles only apply under html.js, so the page
 * is fully visible without JavaScript. A reboot clears the flags so every
 * section plays its entrance again.
 */
export function RevealObserver() {
  useEffect(
    () =>
      onEachBoot(() => {
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
        );
        const watch = (root: ParentNode) =>
          root
            .querySelectorAll("[data-reveal]:not(.is-in)")
            .forEach((element) => observer.observe(element));
        watch(document);

        // Elements that mount later (e.g. the project grid coming back after
        // an empty search) still need to be revealed.
        const mutations = new MutationObserver((records) => {
          for (const record of records) {
            record.addedNodes.forEach((node) => {
              if (!(node instanceof Element)) return;
              if (node.matches("[data-reveal]:not(.is-in)")) {
                observer.observe(node);
              }
              watch(node);
            });
          }
        });
        mutations.observe(document.body, { childList: true, subtree: true });

        return () => {
          mutations.disconnect();
          observer.disconnect();
          document
            .querySelectorAll("[data-reveal].is-in")
            .forEach((element) => element.classList.remove("is-in"));
        };
      }),
    [],
  );

  return null;
}
