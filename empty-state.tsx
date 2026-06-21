import { create } from "zustand";

export type ActiveTool = "select" | "shape" | "pen" | "text";
export type ActivePanel = "layers" | "properties" | "presets" | null;
export type ShortcutScope = "global" | "canvas" | "code-editor" | "panel";

interface UiState {
  activeTool: ActiveTool;
  activePanel: ActivePanel;
  activeShortcutScope: ShortcutScope;
  isExportDialogOpen: boolean;
  isCodeEditorOpen: boolean;

  setActiveTool: (tool: ActiveTool) => void;
  setActivePanel: (panel: ActivePanel) => void;
  setActiveShortcutScope: (scope: ShortcutScope) => void;
  toggleExportDialog: (open?: boolean) => void;
  toggleCodeEditor: (open?: boolean) => void;
}

/**
 * Pure UI state — no document content, no network state. Kept separate
 * from editor-store so toggling a panel never re-renders canvas/document
 * consumers. See architecture doc section 5.
 */
export const useUiStore = create<UiState>((set) => ({
  activeTool: "select",
  activePanel: "layers",
  activeShortcutScope: "global",
  isExportDialogOpen: false,
  isCodeEditorOpen: false,

  setActiveTool: (tool) => set({ activeTool: tool }),
  setActivePanel: (panel) => set({ activePanel: panel }),
  setActiveShortcutScope: (scope) => set({ activeShortcutScope: scope }),
  toggleExportDialog: (open) =>
    set((s) => ({ isExportDialogOpen: open ?? !s.isExportDialogOpen })),
  toggleCodeEditor: (open) =>
    set((s) => ({ isCodeEditorOpen: open ?? !s.isCodeEditorOpen })),
}));
