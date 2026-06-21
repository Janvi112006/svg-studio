import { create } from "zustand";

export type SaveStatus = "saved" | "saving" | "dirty" | "error";

interface ProjectMeta {
  id: string;
  name: string;
}

interface ProjectState {
  currentProject: ProjectMeta | null;
  saveStatus: SaveStatus;

  setCurrentProject: (project: ProjectMeta | null) => void;
  setSaveStatus: (status: SaveStatus) => void;
}

/**
 * Holds metadata about the open project (name, save status) — NOT its
 * SVG content (that's editor-store). Network calls themselves are
 * React Query's job; this store just reflects resulting status for the
 * UI (see architecture doc section 10.1).
 */
export const useProjectStore = create<ProjectState>((set) => ({
  currentProject: null,
  saveStatus: "saved",

  setCurrentProject: (project) => set({ currentProject: project }),
  setSaveStatus: (status) => set({ saveStatus: status }),
}));
