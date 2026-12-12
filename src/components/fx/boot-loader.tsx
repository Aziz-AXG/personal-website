"use client";

import { useEffect, useState } from "react";
import {
  BOOT_EVENT,
  BOOT_STORAGE_KEY,
  REBOOT_EVENT,
  prefersReducedMotion,
} from "@/lib/boot";

export type BootLine = { tag: string; text: string; status: string };

type Phase = "boot" | "exit" | "done";

const BOOT_MS = 2400;
const EXIT_MS = 650;

export function BootLoader({ lines }: { lines: BootLine[] }) {
  const [phase, setPhase] = useState<Phase>("boot");
  // Bumped by the footer's reboot; re-runs the sequence and remounts the
  // overlay so its CSS animations start from zero.
  const [run, setRun] = useState(0);

  useEffect(() => {
    const replay = () => {
      setPhase("boot");
      setRun((count) => count + 1);
    };
    window.addEventListener(REBOOT_EVENT, replay);
    return () => window.removeEventListener(REBOOT_EVENT, replay);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const timers: number[] = [];

    // Repeat visit: the head script already hid the overlay, just unmount it.
    // (A reboot clears `booted` before bumping `run`, so it never lands here.)
    if (root.classList.contains("booted")) {
      timers.push(window.setTimeout(() => setPhase("done"), 0));
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      setPhase("exit");
      try {
        sessionStorage.setItem(BOOT_STORAGE_KEY, "1");
      } catch {
        /* storage may be blocked; the overlay simply shows again next time */
      }
      root.classList.add("booted");
      window.dispatchEvent(new Event(BOOT_EVENT));
      timers.push(window.setTimeout(() => setPhase("done"), EXIT_MS));
    };

    const skip = (event: Event) => {
      if (
        event instanceof KeyboardEvent &&
        (event.metaKey || event.ctrlKey || event.altKey)
      ) {
        return;
      }
      finish();
    };

    timers.push(
      window.setTimeout(finish, prefersReducedMotion() ? 500 : BOOT_MS),
    );
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [run]);

  if (phase === "done") return null;

  return (
    <div
      className={phase === "exit" ? "boot boot--exit" : "boot"}
      key={run}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="boot__grid" aria-hidden="true" />
      <div className="boot__frame" aria-hidden="true">
        <div className="boot__top">
          <span>AXG // SYS.BOOT</span>
          <span>BUILD 2.0.26</span>
        </div>

        <div className="boot__logo glitch" data-text="AXG">
          AXG
        </div>
        <p className="boot__sub">Aziz Falah Hassan · full-stack interface</p>

        <ol className="boot__log">
          {lines.map((line, index) => (
            <li
              key={line.tag + line.text}
              style={{ "--i": index } as React.CSSProperties}
            >
              <span className="boot__tag">{line.tag}</span>
              <span className="boot__text">{line.text}</span>
              <span className="boot__dots" />
              <span
                className={
                  line.status === "OK" ? "boot__ok" : "boot__ok boot__ok--hot"
                }
              >
                {line.status}
              </span>
            </li>
          ))}
        </ol>

        <div className="boot__bar">
          <div className="boot__fill" />
        </div>
        <div className="boot__meta">
          <span className="boot__skip">Press any key to skip</span>
          <span className="boot__pct" />
        </div>
      </div>
    </div>
  );
}
