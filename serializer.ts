"use client";

import { useEffect } from "react";
import { shortcutRegistry } from "@/lib/shortcuts/shortcut-registry";
import type { ShortcutDefinition } from "@/lib/shortcuts/types";
import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { useHistoryStore } from "@/stores/history-store";
import { duplicateSelectedNodes, copySelectedNodes, pasteClipboard } from "@/hooks/editor-actions";

/**
 * Deletes every currently selected node, re-checking existence on each
 * iteration via a fresh store read — not a single stale snapshot.
 * Without this, selecting both a group and one of its children and
 * deleting them would throw on the second removal: removing the group
 * already removes its descendants (see scene-graph.ts's removeNode),
 * so the child id no longer exists by the time its own turn comes up.
 */
function deleteSelectedNodes() {
  const { selectedNodeIds, clearSelection } = useSelectionStore.getState();
  for (const id of selectedNodeIds) {
    const { sceneGraph, removeNode } = useEditorStore.getState();
    if (id === sceneGraph.rootId) continue;
    if (!sceneGraph.nodes[id]) continue;
    removeNode(id);
  }
  clearSelection();
}

/**
 * Registers real `action` callbacks for the default shortcut set
 * (default-shortcuts.ts intentionally ships without actions — see its
 * own comment) against the actual stores. Combine with
 * useKeyboardShortcuts() (the document-level listener) in the editor
 * page; this hook only handles registration/cleanup.
 */
export function useEditorShortcuts() {
  useEffect(() => {
    const definitions: ShortcutDefinition[] = [
      {
        id: "undo",
        combo: "mod+z",
        scope: "global",
        description: "Undo",
        action: () => useHistoryStore.getState().undo(),
      },
      {
        id: "redo",
        combo: "mod+shift+z",
        scope: "global",
        description: "Redo",
        action: () => useHistoryStore.getState().redo(),
      },
      {
        id: "delete-selection",
        combo: "delete",
        scope: "canvas",
        description: "Delete selection",
        action: deleteSelectedNodes,
      },
      {
        id: "delete-selection-backspace",
        combo: "backspace",
        scope: "canvas",
        description: "Delete selection",
        action: deleteSelectedNodes,
      },
      {
        id: "duplicate-selection",
        combo: "mod+d",
        scope: "canvas",
        description: "Duplicate selection",
        action: duplicateSelectedNodes,
      },
      {
        id: "copy-selection",
        combo: "mod+c",
        scope: "canvas",
        description: "Copy selection",
        action: copySelectedNodes,
      },
      {
        id: "paste-selection",
        combo: "mod+v",
        scope: "canvas",
        description: "Paste",
        action: pasteClipboard,
      },
    ];

    definitions.forEach((definition) => shortcutRegistry.register(definition));
    return () => {
      definitions.forEach((definition) => shortcutRegistry.unregister(definition.id));
    };
  }, []);
}
