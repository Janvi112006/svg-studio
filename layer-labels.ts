import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { cloneSubtree, type SceneNode, type SceneGraph } from "@/lib/svg/scene-graph";

/**
 * Module-level, not store state — this is an internal app clipboard
 * (not the OS clipboard). Deliberately simple: the real
 * `navigator.clipboard` API adds async permission prompts and
 * cross-browser inconsistencies that aren't worth it for an MVP-level
 * "copy this shape, paste it again" feature scoped to one tab.
 */
let clipboard: { rootNode: SceneNode; nodes: Record<string, SceneNode> } | null = null;

/** Duplicates every currently selected node (skipping the root, which can't be duplicated), selecting the new copies afterward. */
export function duplicateSelectedNodes() {
  const { selectedNodeIds, select } = useSelectionStore.getState();
  const newIds: string[] = [];

  for (const id of selectedNodeIds) {
    const { sceneGraph, addSubtree } = useEditorStore.getState();
    if (id === sceneGraph.rootId) continue;
    const node = sceneGraph.nodes[id];
    if (!node) continue;

    const parentId = node.parentId ?? sceneGraph.rootId;
    const parent = sceneGraph.nodes[parentId];
    const insertIndex = parent ? parent.childrenIds.indexOf(id) + 1 : undefined;

    const { rootNode, nodes } = cloneSubtree(sceneGraph, id);
    addSubtree(nodes, rootNode.id, parentId, insertIndex);
    newIds.push(rootNode.id);
  }

  if (newIds.length > 0) select(newIds);
}

/** Copies the first selected node (and its descendants) into the in-memory clipboard. */
export function copySelectedNodes() {
  const { selectedNodeIds } = useSelectionStore.getState();
  const { sceneGraph } = useEditorStore.getState();

  const firstId = selectedNodeIds[0];
  if (!firstId || firstId === sceneGraph.rootId) {
    clipboard = null;
    return;
  }
  const node = sceneGraph.nodes[firstId];
  if (!node) {
    clipboard = null;
    return;
  }

  clipboard = cloneSubtree(sceneGraph, firstId);
}

/** Pastes a fresh copy of whatever's in the clipboard at the document root, selecting it. Multiple pastes each get distinct ids. */
export function pasteClipboard() {
  if (!clipboard) return;
  const { sceneGraph, addSubtree } = useEditorStore.getState();
  const { select } = useSelectionStore.getState();

  // Clone again from the stored clipboard fragment (not the live
  // graph) so every paste gets fresh ids, regardless of how many times
  // it's been pasted before. cloneSubtree only needs `nodes` for its
  // lookups, so a minimal fragment graph (no real rootId) is enough.
  const fragment: SceneGraph = { rootId: clipboard.rootNode.id, nodes: clipboard.nodes };
  const { rootNode, nodes } = cloneSubtree(fragment, clipboard.rootNode.id);

  addSubtree(nodes, rootNode.id, sceneGraph.rootId);
  select([rootNode.id]);
}

/** Test-only escape hatch — clears the module-level clipboard between test cases. */
export function __clearClipboardForTests() {
  clipboard = null;
}
