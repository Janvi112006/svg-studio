"use client";

import { useEffect, useState } from "react";
import { listDocuments, deleteDocument } from "@/lib/storage/local-documents";
import { ProjectList } from "@/components/projects/project-list/project-list";
import { ProjectCreateDialog } from "@/components/projects/project-create-dialog/project-create-dialog";
import { EmptyState } from "@/components/shared/empty-state/empty-state";
import type { ProjectSummary } from "@/types/project.types";

export default function DashboardPage() {
  // Start empty and populate in an effect (client-only): localStorage
  // doesn't exist during server rendering, so reading it during render
  // would either throw or mismatch what the server produced. Starting
  // empty and filling in after mount keeps server/client output
  // identical at hydration time, then updates immediately after.
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    setProjects(listDocuments());
    setHasLoaded(true);
  }, []);

  function refresh() {
    setProjects(listDocuments());
  }

  function handleDelete(id: string) {
    deleteDocument(id);
    refresh();
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Saved locally in this browser — nothing here leaves your device.
          </p>
        </div>
        <ProjectCreateDialog />
      </div>

      {hasLoaded && projects.length === 0 && (
        <EmptyState
          title="No projects yet"
          description="Create your first project to start designing SVGs — visually or in code."
          action={<ProjectCreateDialog />}
        />
      )}

      {projects.length > 0 && <ProjectList projects={projects} onDelete={handleDelete} />}
    </div>
  );
}
