"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LiveClock } from "./live-clock";

const LINKS = [
  { id: "boot", label: "Profile", index: "01" },
  { id: "experience", label: "Experience", index: "02" },
  { id: "stack", label: "Stack", index: "03" },
  { id: "worklog", label: "Projects", index: "04" },
  { id: "contact", label: "Contact", index: "05" },
];

export function Nav() {
  const [active, setActive] = useState(LINKS[0].id);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-42% 0px -52% 0px" },
    );
    for (const link of LINKS) {
      const section = document.getElementById(link.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1040) setOpen(false);
    };
    root.classList.add("menu-open");
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      root.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <header className="hud-nav">
        <div className="hud-nav__inner">
          <a
            className="brand"
            href="#boot"
            aria-label="Aziz Falah Hassan, back to top"
          >
            <span className="brand__mark" aria-hidden="true">
              AXG
            </span>
            <span className="brand__meta" aria-hidden="true">
              <span>Aziz Falah</span>
              <span>{"//portfolio"}</span>
            </span>
          </a>

          <nav className="hud-nav__links" aria-label="Primary">
            {LINKS.map((link) => (
              <a
                aria-current={active === link.id ? "location" : undefined}
                className="hud-nav__link"
                href={`#${link.id}`}
                key={link.id}
              >
                <span className="hud-nav__idx">{link.index}</span>
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hud-nav__status">
            <span className="signal" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="hud-nav__clock">
              <small>BGD</small>
              <LiveClock />
            </span>
          </div>

          <button
            aria-controls="mobile-menu"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="hud-nav__menu"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
            <span>{open ? "Close" : "Menu"}</span>
          </button>
        </div>
        <div className="hud-nav__progress" aria-hidden="true" />
      </header>

      {/* Outside the header: its backdrop-filter would trap position: fixed. */}
      <nav
        aria-label="Mobile"
        className="mmenu"
        data-open={open}
        id="mobile-menu"
        inert={!open}
      >
        {LINKS.map((link) => (
          <a
            aria-current={active === link.id ? "location" : undefined}
            href={`#${link.id}`}
            key={link.id}
            onClick={() => setOpen(false)}
          >
            <span>{link.index}</span>
            {link.label}
          </a>
        ))}
        <p className="mmenu__foot">
          <span>BGD</span>
          <LiveClock />
          <span>UTC+03</span>
        </p>
      </nav>
    </>
  );
}
