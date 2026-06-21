"use client";

import { Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHistoryStore } from "@/stores/history-store";

export function HistoryControls() {
  const canUndo = useHistoryStore((s) => s.canUndo);
  const canRedo = useHistoryStore((s) => s.canRedo);
  const undo = useHistoryStore((s) => s.undo);
  const redo = useHistoryStore((s) => s.redo);

  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="sm" disabled={!canUndo} onClick={undo} aria-label="Undo">
        <Undo2 className="h-4 w-4" />
      </Button>
      <Button variant="outline" size="sm" disabled={!canRedo} onClick={redo} aria-label="Redo">
        <Redo2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
