import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import {
  createEmptySceneGraph,
  insertNode as insertNodePure,
  insertSubtree as insertSubtreePure,
  removeNode as removeNodePure,
  updateNodeAttributes as updateNodeAttributesPure,
  reparentNode as reparentNodePure,
  type SceneGraph,
  type SceneNode,
} from "@/lib/svg/scene-graph";

interface EditorState {
  sceneGraph: SceneGraph;
  viewport: { zoom: number; panX: number; panY: number };

  /** Replaces the entire scene graph — used when opening a project/version or after undo/redo (Phase 7). */
  loadSceneGraph: (graph: SceneGraph) => void;
  resetSceneGraph: () => void;

  addNode: (node: SceneNode, parentId: string, index?: number) => void;
  /** Merges a whole detached subtree (duplicate-element, paste) — see insertSubtree's own comment for why this isn't just addNode in a loop. */
  addSubtree: (nodes: Record<string, SceneNode>, rootId: string, parentId: string, index?: number) => void;
  updateNode: (nodeId: string, attributes: Record<string, string>) => void;
  removeNode: (nodeId: string) => void;
  reparentNode: (nodeId: string, newParentId: string, index?: number) => void;

  setViewport: (viewport: Partial<EditorState["viewport"]>) => void;
}

/**
 * Mutations are thin wrappers around the pure functions in lib/svg/
 * scene-graph.ts — the store's only job is to hold the current graph
 * reactively and call those functions, never to contain scene-graph
 * logic itself. That logic stays unit-tested in isolation
 * (tests/unit/svg/scene-graph.test.ts) without any dependency on
 * Zustand or React. Assigning a freshly-returned graph object to a
 * draft property is fully supported by Immer — it's just a replace.
 */
export const useEditorStore = create<EditorState>()(
  immer((set) => ({
    sceneGraph: createEmptySceneGraph(),
    viewport: { zoom: 1, panX: 0, panY: 0 },

    loadSceneGraph: (graph) =>
      set((state) => {
        state.sceneGraph = graph;
      }),

    resetSceneGraph: () =>
      set((state) => {
        state.sceneGraph = createEmptySceneGraph();
      }),

    addNode: (node, parentId, index) =>
      set((state) => {
        state.sceneGraph = insertNodePure(state.sceneGraph, node, parentId, index);
      }),

    addSubtree: (nodes, rootId, parentId, index) =>
      set((state) => {
        state.sceneGraph = insertSubtreePure(state.sceneGraph, nodes, rootId, parentId, index);
      }),

    updateNode: (nodeId, attributes) =>
      set((state) => {
        state.sceneGraph = updateNodeAttributesPure(state.sceneGraph, nodeId, attributes);
      }),

    removeNode: (nodeId) =>
      set((state) => {
        state.sceneGraph = removeNodePure(state.sceneGraph, nodeId);
      }),

    reparentNode: (nodeId, newParentId, index) =>
      set((state) => {
        state.sceneGraph = reparentNodePure(state.sceneGraph, nodeId, newParentId, index);
      }),

    setViewport: (viewport) =>
      set((state) => {
        Object.assign(state.viewport, viewport);
      }),
  })),
);
