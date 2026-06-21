"use client";

import { useEffect } from "react";
import { shortcutRegistry } from "@/lib/shortcuts/shortcut-registry";
import { useUiStore } from "@/stores/ui-store";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Mounts a single document-level keydown listener at the app shell level
 * and delegates matching to the shortcut registry, scoped by the
 * currently active scope tracked in ui-store. Mount once near the root
 * of the (app) layout — not per-component. See architecture doc
 * section 12.3.
 *
 * Guards against firing while the user is typing in a form field or
 * Monaco's editor (which renders a real contenteditable/textarea
 * internally) — critical now that Phase 7 wires Delete/Backspace to
 * real node deletion. Without this, pressing Backspace while renaming a
 * project or editing an inspector field would delete the selected
 * shape instead of erasing a character.
 */
export function useKeyboardShortcuts() {
  const activeShortcutScope = useUiStore((s) => s.activeShortcutScope);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      shortcutRegistry.dispatch(event, [activeShortcutScope, "global"]);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [activeShortcutScope]);
}
