import profile from "@/data/profile.json";
import projectsData from "@/data/projects.json";
import experience from "@/data/experience.json";
import skills from "@/data/skills.json";
import { monthKey } from "@/lib/time";
import { BootLoader } from "@/components/fx/boot-loader";
import { RevealObserver } from "@/components/fx/reveal-observer";
import { Reticle } from "@/components/fx/reticle";
import { TiltField } from "@/components/fx/tilt-field";
import { Ticker } from "@/components/fx/ticker";
import { Nav } from "@/components/hud/nav";
import { SideRail } from "@/components/hud/side-rail";
import { Hero } from "@/components/sections/hero";
import { Experience, type Position } from "@/components/sections/experience";
import { Stack } from "@/components/sections/stack";
import { Projects } from "@/components/sections/projects";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";
import type { Project } from "@/components/sections/project-database";

export default function Home() {
  const projects = projectsData as Project[];
  const positions = experience.positions as Position[];
  const renderedAt = new Date();
  const serverNow = monthKey(renderedAt);

  const current = positions.find((position) => position.end === null) ?? null;
  const careerStart = positions.reduce(
    (min, position) => (position.start < min ? position.start : min),
    positions[0]?.start ?? serverNow,
  );
  // Counted across every contract, past or present.
  const ventures = positions
    .filter((position) => position.tagLabel === "Ventures")
    .reduce((sum, position) => sum + position.tags.length, 0);
  const openSource = projects.filter(
    (project) => project.visibility.trim().toLowerCase() === "public",
  ).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    url: profile.website,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Baghdad",
      addressCountry: "IQ",
    },
    worksFor: current
      ? { "@type": "Organization", name: current.company }
      : undefined,
    alumniOf: experience.education.map((item) => ({
      "@type": "CollegeOrUniversity",
      name: item.school,
    })),
    knowsAbout: profile.specialties,
    sameAs: profile.socials.map((social) => social.url),
  };

  const attributes = [...skills.modules]
    .sort((a, b) => b.level - a.level)
    .map((module) => ({
      label: module.title.split(" ")[0],
      level: module.level,
    }));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <BootLoader
        lines={[
          { tag: "SYS", text: "Kernel axg.core", status: "OK" },
          { tag: "MEM", text: "Allocating neural buffers", status: "OK" },
          { tag: "NET", text: "Uplink Baghdad node · UTC+03", status: "OK" },
          {
            tag: "DB",
            text: `Indexing ${projects.length} project shards`,
            status: "OK",
          },
          {
            tag: "LOG",
            text: `Career log · ${positions.length} contracts`,
            status: "OK",
          },
          {
            tag: "AUTH",
            text: `Identity ${profile.handle}`,
            status: "GRANTED",
          },
        ]}
      />

      <Nav />
      <SideRail coordinates={profile.coordinates} />

      <main id="main">
        <Hero
          attributes={attributes}
          careerStart={careerStart}
          current={
            current
              ? {
                  role: current.role,
                  company: current.company,
                  summary: current.summary,
                }
              : null
          }
          availability={profile.availability}
          education={experience.education[0] ?? null}
          profile={profile}
          serverNow={serverNow}
          stats={{
            projects: projects.length,
            openSource,
            ventures,
          }}
        />

        <Ticker
          primary={profile.specialties}
          secondary={[
            "Full-stack",
            "Baghdad // UTC+03",
            "Web · Mobile · CLI",
            "Open to projects",
            "Type-safe APIs",
            "Multilingual UI",
          ]}
        />

        <Experience
          education={experience.education}
          positions={positions}
          projects={projects}
          serverNow={serverNow}
        />
        <Stack loadout={skills.loadout} modules={skills.modules} />
        <Projects projects={projects} />
        <Contact profile={profile} />
      </main>

      <Footer name={profile.name} year={renderedAt.getUTCFullYear()} />

      <RevealObserver />
      <TiltField />
      <Reticle />
      <div className="fx fx--vignette" aria-hidden="true" />
      <div className="fx fx--scan" aria-hidden="true" />
      <div className="fx fx--noise" aria-hidden="true" />
    </>
  );
}
