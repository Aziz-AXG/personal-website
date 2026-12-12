import {
  Bot,
  LayoutTemplate,
  Server,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { CountUp } from "@/components/fx/count-up";
import { SectionHeader } from "@/components/ui/section-header";

export type SkillModule = {
  id: string;
  title: string;
  detail: string;
  level: number;
  status: string;
  icon: string;
  techs: string[];
};

export type LoadoutRow = { label: string; items: string[] };

const ICONS: Record<string, LucideIcon> = {
  server: Server,
  layout: LayoutTemplate,
  bot: Bot,
  smartphone: Smartphone,
};

function tier(level: number) {
  if (level >= 90) return { name: "Legendary", tone: "legendary" };
  if (level >= 85) return { name: "Epic", tone: "epic" };
  return { name: "Rare", tone: "rare" };
}

const SEGMENTS = 20;

export function Stack({
  modules,
  loadout,
}: {
  modules: SkillModule[];
  loadout: LoadoutRow[];
}) {
  return (
    <section aria-labelledby="stack-title" className="section stack" id="stack">
      <div className="container">
        <SectionHeader
          id="stack-title"
          index="03"
          kicker="scan --installed-modules"
          title="Installed"
          accent="modules"
          lede="The four systems I build most often, and the full loadout I reach for to ship them."
        />

        <ul className="modules">
          {modules.map((module, index) => {
            const Icon = ICONS[module.icon] ?? Server;
            const rank = tier(module.level);
            const lit = Math.round((module.level / 100) * SEGMENTS);
            return (
              <li
                className={`module module--${rank.tone}`}
                data-reveal
                data-tilt
                key={module.id}
                style={{ "--d": `${index * 80}ms` } as React.CSSProperties}
              >
                <article
                  className="module__shell"
                  aria-labelledby={`module-${module.id}`}
                >
                  <header className="module__head">
                    <span className="module__tier">{rank.name}</span>
                    <span className="module__slot">
                      Slot {String(index + 1).padStart(2, "0")}
                    </span>
                  </header>

                  <div className="module__icon" aria-hidden="true">
                    <Icon size={26} strokeWidth={1.6} />
                  </div>

                  <h3 className="module__title" id={`module-${module.id}`}>
                    {module.title}
                  </h3>
                  <p className="module__detail">{module.detail}</p>

                  <div className="module__level">
                    <span className="module__lvl">
                      LVL{" "}
                      <strong>
                        <CountUp
                          delay={250 + index * 80}
                          duration={1000}
                          value={module.level}
                        />
                      </strong>
                    </span>
                    <span className="segbar" aria-hidden="true">
                      {Array.from({ length: SEGMENTS }, (_, segment) => (
                        <i
                          className={segment < lit ? "on" : undefined}
                          key={segment}
                          style={{ "--s": segment } as React.CSSProperties}
                        />
                      ))}
                    </span>
                  </div>

                  <ul
                    className="module__techs"
                    aria-label={`${module.title} tools`}
                  >
                    {module.techs.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>

                  <footer className="module__foot">
                    <span>Status</span>
                    <span>{module.status}</span>
                  </footer>
                </article>
              </li>
            );
          })}
        </ul>

        <div className="loadout" data-reveal>
          <div className="loadout__head">
            <span>Loadout.cfg</span>
            <span>
              {loadout.reduce((sum, row) => sum + row.items.length, 0)} items
              equipped
            </span>
          </div>
          <dl className="loadout__rows">
            {loadout.map((row) => (
              <div className="loadout__row" key={row.label}>
                <dt>{row.label}</dt>
                <dd>
                  {row.items.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
