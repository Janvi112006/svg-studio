export type ShortcutScope = "global" | "canvas" | "code-editor" | "panel";

export interface ShortcutDefinition {
  id: string;
  /** Use "mod" for Cmd (macOS) / Ctrl (Windows/Linux), resolved at lookup time. */
  combo: string;
  scope: ShortcutScope;
  description: string;
  action: () => void;
}
