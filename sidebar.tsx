import { create } from "zustand";
import { useEditorStore } from "./editor-store";
import type { SceneGraph } from "@/lib/svg/scene-graph";

const MAX_HISTORY = 50;
const DEBOUNCE_MS = 500;

interface HistoryState {
  past: SceneGraph[];
  future: SceneGraph[];
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  /** Internal — called by the editor-store subscription below, not normally called directly. */
  pushSnapshot: (graph: SceneGraph) => void;
  /** Clears all history and resyncs tracking to a freshly loaded document — call when opening/switching documents. */
  reset: (currentGraph: SceneGraph) => void;
}

// Module-level (not store state) — these track the subscription's own
// bookkeeping, separate from the undo/redo stacks themselves. They're
// intentionally outside `create()` because `undo`/`redo` need to flip a
// flag the subscription itself reads, and because the debounce timer
// must survive across multiple store updates without re-creating it.
let isApplyingHistory = false;
let lastTrackedGraph: SceneGraph = useEditorStore.getState().sceneGraph;
let pendingPrevious: SceneGraph | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function flushPending() {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
  if (pendingPrevious) {
    useHistoryStore.getState().pushSnapshot(pendingPrevious);
    pendingPrevious = null;
  }
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  past: [],
  future: [],
  canUndo: false,
  canRedo: false,

  pushSnapshot: (graph) => {
    set((state) => {
      const past = [...state.past, graph].slice(-MAX_HISTORY);
      return { past, future: [], canUndo: true, canRedo: false };
    });
  },

  undo: () => {
    flushPending();
    const { past } = get();
    const previous = past[past.length - 1];
    if (!previous) return;

    const current = useEditorStore.getState().sceneGraph;
    set((state) => {
      const nextPast = state.past.slice(0, -1);
      return {
        past: nextPast,
        future: [current, ...state.future],
        canUndo: nextPast.length > 0,
        canRedo: true,
      };
    });

    isApplyingHistory = true;
    useEditorStore.getState().loadSceneGraph(previous);
    lastTrackedGraph = previous;
    isApplyingHistory = false;
  },

  redo: () => {
    flushPending();
    const { future } = get();
    const next = future[0];
    if (!next) return;

    const current = useEditorStore.getState().sceneGraph;
    set((state) => {
      const nextFuture = state.future.slice(1);
      return {
        future: nextFuture,
        past: [...state.past, current],
        canUndo: true,
        canRedo: nextFuture.length > 0,
      };
    });

    isApplyingHistory = true;
    useEditorStore.getState().loadSceneGraph(next);
    lastTrackedGraph = next;
    isApplyingHistory = false;
  },

  reset: (currentGraph) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    pendingPrevious = null;
    lastTrackedGraph = currentGraph;
    set({ past: [], future: [], canUndo: false, canRedo: false });
  },
}));

/**
 * The actual undo/redo tracking mechanism: subscribe to editor-store
 * directly (not via a React hook) so history tracking works regardless
 * of which components happen to be mounted, and survives navigation
 * between pages within the app. Runs once, at module load.
 *
 * Debounced (500ms quiet period) rather than pushing a snapshot on
 * every single change: typing a multi-digit number into an inspector
 * field fires one editor-store update per keystroke, and without
 * coalescing, undoing that would take as many clicks as there were
 * keystrokes. The snapshot pushed is always "what the graph looked
 * like right before this batch of rapid changes started," not an
 * intermediate state mid-batch.
 *
 * Viewport-only changes (pan/zoom) never trigger this at all — they
 * don't touch `state.sceneGraph`'s reference, so the equality check
 * below skips them for free, with no extra filtering logic needed.
 */
useEditorStore.subscribe((state) => {
  if (isApplyingHistory) {
    lastTrackedGraph = state.sceneGraph;
    return;
  }
  if (state.sceneGraph === lastTrackedGraph) return;

  if (pendingPrevious === null) {
    pendingPrevious = lastTrackedGraph;
  }
  lastTrackedGraph = state.sceneGraph;

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    flushPending();
  }, DEBOUNCE_MS);
});
