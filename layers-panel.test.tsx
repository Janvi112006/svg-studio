"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectStore } from "@/stores/project-store";
import { useEditorStore } from "@/stores/editor-store";
import { useHistoryStore } from "@/stores/history-store";
import { useUiStore } from "@/stores/ui-store";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useEditorShortcuts } from "@/hooks/use-editor-shortcuts";
import { getDocument, saveDocument } from "@/lib/storage/local-documents";
import { CanvasWorkspace } from "@/components/editor/canvas-workspace";
import { LayersPanel } from "@/components/editor/layers-panel/layers-panel";
import { ShapeToolbar } from "@/components/editor/toolbar/shape-toolbar";
import { HistoryControls } from "@/components/editor/toolbar/history-controls";
import { ImportExportControls } from "@/components/editor/toolbar/import-export-controls";
import { CodeEditorToggle } from "@/components/editor/toolbar/code-editor-toggle";
import { CodeEditor } from "@/components/editor/code-editor/code-editor";
import { InspectorPanel } from "@/components/editor/inspector-panel";

export default function ProjectEditorPage({
  params,
}: {
  // Next.js 15 breaking change: params is now a Promise for both
  // Server and Client Component pages (previously a plain object in
  // Next 13/14). For a Client Component, the documented fix is React's
  // `use()` hook, which can unwrap a promise synchronously within a
  // component body — `await` itself isn't usable here since this
  // isn't an async function/Server Component.
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const router = useRouter();
  const [notFound, setNotFound] = useState(false);

  const setCurrentProject = useProjectStore((s) => s.setCurrentProject);
  const setSaveStatus = useProjectStore((s) => s.setSaveStatus);
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const loadSceneGraph = useEditorStore((s) => s.loadSceneGraph);
  const resetSceneGraph = useEditorStore((s) => s.resetSceneGraph);
  const resetHistory = useHistoryStore((s) => s.reset);
  const isCodeEditorOpen = useUiStore((s) => s.isCodeEditorOpen);

  // Document-level keyboard shortcuts: useKeyboardShortcuts mounts the
  // single document keydown listener; useEditorShortcuts registers the
  // real undo/redo/delete actions it dispatches to. Both are no-ops
  // outside this page (cleaned up on unmount).
  useKeyboardShortcuts();
  useEditorShortcuts();

  const setActiveShortcutScope = useUiStore((s) => s.setActiveShortcutScope);
  useEffect(() => {
    // "canvas"-scoped shortcuts (Delete/Backspace) only resolve while
    // this scope is active — ui-store defaults to "global", which
    // would silently make them no-ops without this.
    setActiveShortcutScope("canvas");
    return () => setActiveShortcutScope("global");
  }, [setActiveShortcutScope]);

  // Kept up to date on every scene graph change, so the unmount cleanup
  // below (which runs once, when the effect tears down) can always
  // autosave the LATEST content rather than whatever it was when the
  // effect first ran.
  const sceneGraphRef = useRef(sceneGraph);
  useEffect(() => {
    sceneGraphRef.current = sceneGraph;
  }, [sceneGraph]);

  useEffect(() => {
    const doc = getDocument(projectId);
    if (!doc) {
      setNotFound(true);
      return;
    }

    // Re-bind to a fresh const — same fix as Phase 5's svg-renderer.tsx/
    // inspector-panel.tsx closure-narrowing bug. The guard above narrows
    // `doc` for code inline in THIS scope, but the cleanup function
    // returned below is itself a closure; TypeScript resolves captured
    // variables inside it against their DECLARED type
    // (`LocalDocument | undefined`), not the flow-narrowed type at the
    // point the closure was created. `loadedDoc`'s declared type is
    // `LocalDocument` directly from its initializer, so there's no
    // union for the closure to lose.
    const loadedDoc = doc;

    setCurrentProject({ id: loadedDoc.id, name: loadedDoc.name });
    loadSceneGraph(loadedDoc.sceneGraph);
    resetHistory(loadedDoc.sceneGraph);
    setSaveStatus("saved");

    return () => {
      saveDocument(loadedDoc.id, { sceneGraph: sceneGraphRef.current });
      setCurrentProject(null);
      resetSceneGraph();
    };
    // Intentionally keyed only on the route param — Zustand action
    // functions are stable references and re-running this on every
    // store-function "change" (which never actually happens) would be
    // pointless; re-running it on every sceneGraph change would fight
    // the user's own edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  if (notFound) {
    return (
      <div className="p-6">
        <p className="text-sm text-destructive">Project not found.</p>
        <button
          className="mt-2 text-sm text-primary underline-offset-4 hover:underline"
          onClick={() => router.push("/dashboard")}
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <ShapeToolbar />
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-background px-3 py-2">
        <HistoryControls />
        <ImportExportControls />
      </div>
      <CodeEditorToggle />
      <div className="flex flex-1 overflow-hidden">
        <LayersPanel />
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <CanvasWorkspace />
          </div>
          {isCodeEditorOpen && (
            <div className="h-64 border-t border-border">
              <CodeEditor />
            </div>
          )}
        </div>
        <InspectorPanel />
      </div>
    </div>
  );
}
