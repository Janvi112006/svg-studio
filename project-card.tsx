"use client";

import type { ComponentType } from "react";
import { Square, Circle, Minus, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { createDefaultShapeNode, type CreatableShapeType } from "@/lib/svg/shape-defaults";

interface ShapeButtonConfig {
  type: CreatableShapeType;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const SHAPES: ShapeButtonConfig[] = [
  { type: "rect", label: "Rectangle", icon: Square },
  { type: "circle", label: "Circle", icon: Circle },
  { type: "ellipse", label: "Ellipse", icon: Circle },
  { type: "line", label: "Line", icon: Minus },
  { type: "text", label: "Text", icon: Type },
];

/**
 * Inserts a new default-attributed node at the document root and
 * immediately selects it, so the inspector panel shows it right away
 * without an extra click — satisfies "Immediately render on canvas"
 * end-to-end (render follows from editor-store's reactivity, selection
 * just makes the result obviously visible/editable).
 */
export function ShapeToolbar() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const addNode = useEditorStore((s) => s.addNode);
  const select = useSelectionStore((s) => s.select);

  function handleCreate(type: CreatableShapeType) {
    const node = createDefaultShapeNode(type);
    addNode(node, sceneGraph.rootId);
    select([node.id]);
  }

  return (
    <div className="flex items-center gap-1 border-b border-border bg-background px-3 py-2">
      {SHAPES.map(({ type, label, icon: Icon }) => (
        <Button key={type} variant="outline" size="sm" onClick={() => handleCreate(type)}>
          <Icon className="mr-1.5 h-4 w-4" />
          {label}
        </Button>
      ))}
    </div>
  );
}
