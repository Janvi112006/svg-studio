"use client";

import { useEffect, useRef, useState } from "react";
import { useEditorStore } from "@/stores/editor-store";
import { serializeSceneGraphToSvg } from "@/lib/svg/serializer";
import { parseAndValidateSvg } from "@/lib/svg/code-sync";
import type { SceneGraph } from "@/lib/svg/scene-graph";

export interface UseCodeEditorSync {
  text: string;
  error: string | null;
  /** Call with the editor's current text on every change. */
  applyText: (nextText: string) => void;
}

/**
 * Bidirectional sync between editor-store's SceneGraph and the plain
 * SVG text shown in the Monaco-based code editor.
 *
 * - SceneGraph -> text: re-serializes whenever the graph changes for a
 *   reason OTHER than this hook's own applyText() call — tracked via a
 *   reference-equality check against the exact graph object this hook
 *   itself produced and handed to editor-store. That means canvas/
 *   inspector/shape-toolbar edits made while the code editor is open
 *   are reflected in the text, while the code editor's own keystrokes
 *   don't cause a redundant re-serialize (which would fight the user's
 *   cursor position).
 * - Text -> SceneGraph: parses + sanitizes on every call to applyText;
 *   on success, loads the result into editor-store; on failure,
 *   surfaces `error` and leaves editor-store completely untouched —
 *   bad/in-progress text never corrupts good canvas state.
 */
export function useCodeEditorSync(): UseCodeEditorSync {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const loadSceneGraph = useEditorStore((s) => s.loadSceneGraph);

  const [text, setText] = useState<string>(() => serializeSceneGraphToSvg(sceneGraph));
  const [error, setError] = useState<string | null>(null);
  const lastSyncedGraphRef = useRef<SceneGraph>(sceneGraph);

  useEffect(() => {
    if (sceneGraph !== lastSyncedGraphRef.current) {
      setText(serializeSceneGraphToSvg(sceneGraph));
      setError(null);
      lastSyncedGraphRef.current = sceneGraph;
    }
  }, [sceneGraph]);

  function applyText(nextText: string) {
    setText(nextText);

    const result = parseAndValidateSvg(nextText);
    if (!result.success) {
      setError(result.error);
      return;
    }

    setError(null);
    lastSyncedGraphRef.current = result.graph;
    loadSceneGraph(result.graph);
  }

  return { text, error, applyText };
}
