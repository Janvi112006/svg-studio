"use client";

import { Button } from "@/components/ui/button";
import { useProjectStore } from "@/stores/project-store";
import { useEditorStore } from "@/stores/editor-store";
import { saveDocument } from "@/lib/storage/local-documents";

const SAVE_STATUS_LABEL: Record<string, string> = {
  saved: "Saved",
  saving: "Saving…",
  dirty: "Unsaved changes",
  error: "Failed to save",
};

/**
 * Context-aware: shows the open document's name + save status when one
 * is set in project-store (editor pages), otherwise falls back to the
 * app name (dashboard). "Save" writes the current scene graph straight
 * to localStorage — there's no server round-trip in this app at all.
 */
export function Navbar() {
  const currentProject = useProjectStore((s) => s.currentProject);
  const saveStatus = useProjectStore((s) => s.saveStatus);
  const setSaveStatus = useProjectStore((s) => s.setSaveStatus);
  const sceneGraph = useEditorStore((s) => s.sceneGraph);

  function handleSave() {
    if (!currentProject) return;
    setSaveStatus("saving");
    const result = saveDocument(currentProject.id, { sceneGraph });
    setSaveStatus(result ? "saved" : "error");
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-background px-4">
      <div className="flex items-center gap-3 text-sm">
        <span className="font-medium">{currentProject?.name ?? "SVG Studio"}</span>
        {currentProject && (
          <span className="text-xs text-muted-foreground">{SAVE_STATUS_LABEL[saveStatus]}</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={!currentProject}>
          Export
        </Button>
        <Button size="sm" disabled={!currentProject} onClick={handleSave}>
          Save
        </Button>
      </div>
    </header>
  );
}
