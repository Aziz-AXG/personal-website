"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/boot";

const TARGETS =
  "a[href], button:not(:disabled), input, select, textarea, summary, [role='button']";
/** Idle reticle size and the padding it keeps around a locked target. */
const IDLE = 26;
const PAD = 6;
const EASE = 0.24;

/**
 * Targeting reticle that trails the pointer and snaps around interactive
 * elements. Purely decorative: the native cursor stays visible, and it only
 * runs for fine pointers without reduced motion.
 */
export function Reticle() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reticle = ref.current;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!reticle || !fine.matches || prefersReducedMotion()) return;

    let pointerX = -100;
    let pointerY = -100;
    let target: Element | null = null;
    const box = { x: -100, y: -100, w: IDLE, h: IDLE };
    let frame = 0;

    const goal = () => {
      if (target?.isConnected) {
        const rect = target.getBoundingClientRect();
        return {
          x: rect.left - PAD,
          y: rect.top - PAD,
          w: rect.width + PAD * 2,
          h: rect.height + PAD * 2,
        };
      }
      return {
        x: pointerX - IDLE / 2,
        y: pointerY - IDLE / 2,
        w: IDLE,
        h: IDLE,
      };
    };

    const step = () => {
      frame = 0;
      const next = goal();
      let moving = false;
      for (const key of ["x", "y", "w", "h"] as const) {
        const delta = next[key] - box[key];
        if (Math.abs(delta) > 0.15) moving = true;
        box[key] += delta * EASE;
      }
      reticle.style.transform = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(1)}px, 0)`;
      reticle.style.width = `${box.w.toFixed(1)}px`;
      reticle.style.height = `${box.h.toFixed(1)}px`;
      if (moving) frame = requestAnimationFrame(step);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const first = pointerX < 0;
      pointerX = event.clientX;
      pointerY = event.clientY;
      const hit =
        event.target instanceof Element ? event.target.closest(TARGETS) : null;
      if (hit !== target) {
        target = hit;
        reticle.classList.toggle("is-locked", Boolean(hit));
      }
      if (first) {
        // Appear at the pointer instead of flying in from the corner.
        Object.assign(box, goal());
      }
      reticle.classList.add("is-live");
      schedule();
    };

    const hide = () => {
      reticle.classList.remove("is-live");
    };

    document.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      document.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div aria-hidden="true" className="reticle" ref={ref}>
      <span className="reticle__tag">Lock</span>
    </div>
  );
}
