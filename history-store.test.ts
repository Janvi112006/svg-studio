import type { ShortcutDefinition, ShortcutScope } from "./types";
import { SCOPE_PRIORITY } from "./shortcut-scopes";

/**
 * Framework-agnostic registry: register/unregister definitions, resolve
 * a key event to the highest-priority matching scope, dispatch its
 * action. The React binding (use-keyboard-shortcuts) owns the actual
 * document listener and feeds events in here. See architecture doc
 * section 12.3.
 */
export class ShortcutRegistry {
  private definitions = new Map<string, ShortcutDefinition>();

  register(definition: ShortcutDefinition) {
    this.definitions.set(definition.id, definition);
  }

  unregister(id: string) {
    this.definitions.delete(id);
  }

  private normalizeCombo(event: KeyboardEvent): string {
    const parts: string[] = [];
    const mod = event.metaKey || event.ctrlKey;
    if (mod) parts.push("mod");
    if (event.shiftKey) parts.push("shift");
    if (event.altKey) parts.push("alt");
    parts.push(event.key.toLowerCase());
    return parts.join("+");
  }

  /** Returns the matching definition for the given event + active scopes, or null. */
  resolve(event: KeyboardEvent, activeScopes: ShortcutScope[]): ShortcutDefinition | null {
    const combo = this.normalizeCombo(event);
    const candidates = [...this.definitions.values()].filter((d) => d.combo === combo);
    if (candidates.length === 0) return null;

    for (const scope of SCOPE_PRIORITY) {
      if (!activeScopes.includes(scope)) continue;
      const match = candidates.find((d) => d.scope === scope);
      if (match) return match;
    }
    return null;
  }

  dispatch(event: KeyboardEvent, activeScopes: ShortcutScope[]) {
    const match = this.resolve(event, activeScopes);
    if (match) {
      event.preventDefault();
      match.action();
    }
  }
}

export const shortcutRegistry = new ShortcutRegistry();
