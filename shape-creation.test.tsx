import type { ShortcutScope } from "./types";

/**
 * Scope priority for conflict resolution: the most specific currently
 * active scope wins, falling back to "global". See architecture doc
 * section 12.3.
 */
export const SCOPE_PRIORITY: ShortcutScope[] = ["code-editor", "panel", "canvas", "global"];
