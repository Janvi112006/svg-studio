"use client";

import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { findNodeById } from "@/lib/svg/scene-graph";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Which numeric position/size fields are relevant to show, per node type. */
const FIELD_MAP: Record<string, string[]> = {
  rect: ["x", "y", "width", "height"],
  circle: ["cx", "cy", "r"],
  ellipse: ["cx", "cy", "rx", "ry"],
  line: ["x1", "y1", "x2", "y2"],
  text: ["x", "y"],
};

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeColorInput(value: string | undefined): string {
  if (value && /^#[0-9a-fA-F]{6}$/.test(value)) return value;
  return "#000000";
}

export function InspectorPanel() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const updateNode = useEditorStore((s) => s.updateNode);
  const selectedNodeIds = useSelectionStore((s) => s.selectedNodeIds);

  const selectedId = selectedNodeIds[0];
  const node = selectedId ? findNodeById(sceneGraph, selectedId) : undefined;

  if (!node) {
    return (
      <aside className="flex w-64 flex-col gap-4 border-l border-border bg-card p-4">
        <p className="text-sm text-muted-foreground">Select a shape to edit its properties.</p>
      </aside>
    );
  }

  /**
   * Re-bind the now-narrowed value to a fresh `const`. This is the fix,
   * not a workaround: TypeScript's control-flow narrowing of `node`
   * from the `if (!node) return` guard above does NOT propagate into
   * `handleAttributeChange`, because that's a separate function
   * DECLARATION (hoisted, analyzed somewhat independently of the
   * enclosing flow) rather than code inline in this same control-flow
   * path. `selectedNode`, by contrast, is typed `SceneNode` directly
   * from its initializer — there's no union to "lose" when a closure
   * captures it, so it stays soundly non-undefined everywhere below,
   * including inside the nested function.
   */
  const selectedNode = node;

  const numericFields = FIELD_MAP[selectedNode.type] ?? [];

  function handleAttributeChange(key: string, value: string) {
    updateNode(selectedNode.id, { [key]: value });
  }

  return (
    <aside className="flex w-64 flex-col gap-4 border-l border-border bg-card p-4">
      <div>
        <p className="text-xs font-medium uppercase text-muted-foreground">{selectedNode.type}</p>
        <p className="truncate text-xs text-muted-foreground">{selectedNode.id}</p>
      </div>

      {numericFields.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {numericFields.map((field) => (
            <div key={field} className="flex flex-col gap-1">
              <Label htmlFor={`attr-${field}`} className="text-xs">
                {capitalize(field)}
              </Label>
              <Input
                id={`attr-${field}`}
                type="number"
                value={selectedNode.attributes[field] ?? ""}
                onChange={(event) => handleAttributeChange(field, event.target.value)}
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <Label htmlFor="attr-fill" className="text-xs">
            Fill
          </Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Fill color"
              value={normalizeColorInput(selectedNode.attributes.fill)}
              onChange={(event) => handleAttributeChange("fill", event.target.value)}
              className="h-8 w-8 rounded border border-input"
            />
            <Input
              id="attr-fill"
              value={selectedNode.attributes.fill ?? ""}
              onChange={(event) => handleAttributeChange("fill", event.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <Label htmlFor="attr-stroke" className="text-xs">
            Stroke
          </Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Stroke color"
              value={normalizeColorInput(selectedNode.attributes.stroke)}
              onChange={(event) => handleAttributeChange("stroke", event.target.value)}
              className="h-8 w-8 rounded border border-input"
            />
            <Input
              id="attr-stroke"
              value={selectedNode.attributes.stroke ?? ""}
              onChange={(event) => handleAttributeChange("stroke", event.target.value)}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
