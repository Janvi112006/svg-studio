import { ProjectCard } from "@/components/projects/project-card/project-card";
import type { ProjectSummary } from "@/types/project.types";

interface ProjectListProps {
  projects: ProjectSummary[];
  onDelete: (id: string) => void;
}

export function ProjectList({ projects, onDelete }: ProjectListProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} onDelete={onDelete} />
      ))}
    </div>
  );
}
