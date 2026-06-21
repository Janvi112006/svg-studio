import { create } from "zustand";

interface SelectionState {
  selectedNodeIds: string[];
  hoveredNodeId: string | null;

  select: (nodeIds: string[]) => void;
  toggleSelect: (nodeId: string) => void;
  clearSelection: () => void;
  setHovered: (nodeId: string | null) => void;
}

/**
 * Separate from editor-store deliberately: selection/hover changes far
 * more frequently than document content and should not trigger
 * document-level re-renders. See architecture doc section 5.
 */
export const useSelectionStore = create<SelectionState>((set) => ({
  selectedNodeIds: [],
  hoveredNodeId: null,

  select: (nodeIds) => set({ selectedNodeIds: nodeIds }),
  toggleSelect: (nodeId) =>
    set((s) => ({
      selectedNodeIds: s.selectedNodeIds.includes(nodeId)
        ? s.selectedNodeIds.filter((id) => id !== nodeId)
        : [...s.selectedNodeIds, nodeId],
    })),
  clearSelection: () => set({ selectedNodeIds: [] }),
  setHovered: (nodeId) => set({ hoveredNodeId: nodeId }),
}));
