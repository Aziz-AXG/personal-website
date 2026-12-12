import { SectionHeader } from "@/components/ui/section-header";
import { ProjectDatabase, type Project } from "./project-database";

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <section
      aria-labelledby="worklog-title"
      className="section projects"
      id="worklog"
    >
      <div className="container">
        <SectionHeader
          id="worklog-title"
          index="04"
          kicker="query ./worklog --time-indexed"
          title="Project"
          accent="database"
          lede="Every build I've logged since 2022: client platforms, npm packages, browser extensions, CLIs, and experiments. Encrypted shards are private repos; open one to read the full log."
        />
        <ProjectDatabase projects={projects} />
      </div>
    </section>
  );
}
