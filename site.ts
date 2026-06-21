"use client";

import { Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/stores/ui-store";

/**
 * Deliberately a separate component/file from ShapeToolbar (not added
 * as a button inside it) — ShapeToolbar already has passing tests from
 * Phase 5 and there's no need to touch that file to add this control.
 */
export function CodeEditorToggle() {
  const isCodeEditorOpen = useUiStore((s) => s.isCodeEditorOpen);
  const toggleCodeEditor = useUiStore((s) => s.toggleCodeEditor);

  return (
    <div className="flex items-center gap-1 border-b border-border bg-background px-3 py-1.5">
      <Button
        variant={isCodeEditorOpen ? "secondary" : "outline"}
        size="sm"
        onClick={() => toggleCodeEditor()}
      >
        <Code2 className="mr-1.5 h-4 w-4" />
        {isCodeEditorOpen ? "Hide code" : "Show code"}
      </Button>
    </div>
  );
}
