import type { ShortcutDefinition } from "./types";

/**
 * Declarative shortcut map — the single source of truth for both
 * behavior and the future "Keyboard Shortcuts" help dialog. Actions are
 * wired to store calls in the React binding (use-keyboard-shortcuts),
 * not here, so this module stays framework-agnostic and testable.
 *
 * This list is illustrative (matches architecture doc section 12.4);
 * real `action` callbacks are attached once editor-store/history-store
 * mutations exist (Phase 4+).
 */
export const defaultShortcuts: Omit<ShortcutDefinition, "action">[] = [
  { id: "undo", combo: "mod+z", scope: "global", description: "Undo" },
  { id: "redo", combo: "mod+shift+z", scope: "global", description: "Redo" },
  { id: "delete-selection", combo: "delete", scope: "canvas", description: "Delete selection" },
  { id: "duplicate-selection", combo: "mod+d", scope: "canvas", description: "Duplicate selection" },
  { id: "save", combo: "mod+s", scope: "global", description: "Save / create version" },
  { id: "toggle-code-editor", combo: "mod+`", scope: "global", description: "Toggle code editor" },
  { id: "zoom-in", combo: "mod+=", scope: "canvas", description: "Zoom in" },
  { id: "zoom-out", combo: "mod+-", scope: "canvas", description: "Zoom out" },
];
