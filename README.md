# AXG // Portfolio

Personal site of Aziz Falah Hassan, styled as a cyberpunk HUD: boot sequence,
glitch type, a generated "Neo-Baghdad" skyline, and a terminal-flavoured
project database. Built with Next.js (App Router), TypeScript and Tailwind CSS v4.

```bash
pnpm install
pnpm dev     # http://localhost:3000
pnpm build   # static production build
pnpm lint
```

## Updating content

Everything on the page is driven by JSON in `src/data/`:

| File              | What it controls                                                     |
| ----------------- | -------------------------------------------------------------------- |
| `profile.json`    | Name, headline, contact channels, languages, ticker specialties      |
| `experience.json` | Work history and education (Experience section, hero "Now" line)     |
| `skills.json`     | The four skill modules (levels drive the tiers) and the loadout list |
| `projects.json`   | Project database cards and their full logs                           |

**Work history:** each position takes `start` / `end` as `"YYYY-MM"`. Set
`end` to `null` for a current role. Tenure ("4 yrs 8 mos", counted inclusively
like LinkedIn), the career track and the "years in the field" stat are all
computed from those dates in the visitor's browser, so they stay current
without a redeploy. Optional fields: `about` (one line on the company) and
`modules` (named pieces of work, each with `name`, `venture` and `status`),
which show as a grid on the contract card and as a stacked column over the
contract on the career track.

**Career track:** contracts are drawn as consecutive segments of one line, and
every project in `projects.json` is plotted above it by `createdAt` (height
by complexity, yellow when `featured`). Selecting a project marker opens its
log; selecting a module jumps to its contract card.

## Layout

```
src/
  app/            layout (fonts, boot head script), page composition, globals.css
  components/
    fx/           boot loader, scramble/count-up text, reveal observer, reticle,
                  card tilt, skyline, ticker, barcode
    hud/          top nav + mobile menu, live Baghdad clock, side rails
    sections/     hero, experience, stack, projects, contact, footer
    ui/           section header, brand icons
  lib/            month math, client time hooks, boot/reboot and app events,
                  contract colours
  styles/         base tokens, fx, hud, hero, sections, projects, contact
```

The boot sequence plays once per browser session (press any key to skip, or
use "Reboot system" in the footer to replay it in place from the top). The
targeting reticle and card tilt only run for mouse-style pointers. All motion respects
`prefers-reduced-motion`, and the page stays fully readable without JavaScript.
