"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/boot";

/** Max tilt in degrees at the card's edge. */
const MAX_TILT = 6;
const EASE = 0.16;

type Tilt = {
  /** Target and current rotation (deg) about the X and Y axes. */
  goalX: number;
  goalY: number;
  x: number;
  y: number;
  /** Glare strength 0..1. */
  goalGlare: number;
  glare: number;
};

/**
 * Holographic tilt for every [data-tilt] card, from one delegated listener.
 * Uses the standalone `rotate` property so it stacks with each card's own
 * transform-based reveal and hover animations. Fine pointers only.
 */
export function TiltField() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches || prefersReducedMotion()) return;

    const tilts = new Map<HTMLElement, Tilt>();
    let active: HTMLElement | null = null;
    let frame = 0;

    const step = () => {
      frame = 0;
      tilts.forEach((tilt, element) => {
        tilt.x += (tilt.goalX - tilt.x) * EASE;
        tilt.y += (tilt.goalY - tilt.y) * EASE;
        tilt.glare += (tilt.goalGlare - tilt.glare) * EASE;
        const angle = Math.hypot(tilt.x, tilt.y);
        const settled = element !== active && angle < 0.02 && tilt.glare < 0.01;
        if (settled) {
          element.style.removeProperty("rotate");
          element.style.removeProperty("--glare");
          tilts.delete(element);
          return;
        }
        // rotateX(a) then rotateY(b) is close to one turn about (a, b, 0).
        element.style.rotate = `${tilt.x.toFixed(3)} ${tilt.y.toFixed(3)} 0 ${angle.toFixed(3)}deg`;
        element.style.setProperty("--glare", tilt.glare.toFixed(3));
      });
      if (tilts.size) frame = requestAnimationFrame(step);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const release = (element: HTMLElement | null) => {
      const tilt = element && tilts.get(element);
      if (!tilt) return;
      tilt.goalX = 0;
      tilt.goalY = 0;
      tilt.goalGlare = 0;
    };

    const move = (event: PointerEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-tilt]")
          : null;
      if (target !== active) {
        release(active);
        active = target;
      }
      if (target) {
        const rect = target.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        const tilt = tilts.get(target) ?? {
          goalX: 0,
          goalY: 0,
          x: 0,
          y: 0,
          goalGlare: 0,
          glare: 0,
        };
        tilt.goalX = -py * MAX_TILT * 2;
        tilt.goalY = px * MAX_TILT * 2;
        tilt.goalGlare = 1;
        tilts.set(target, tilt);
        target.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
        target.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
      }
      schedule();
    };

    const leave = () => {
      release(active);
      active = null;
      schedule();
    };

    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);

    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      cancelAnimationFrame(frame);
      tilts.forEach((_, element) => {
        element.style.removeProperty("rotate");
        element.style.removeProperty("--glare");
      });
    };
  }, []);

  return null;
}
