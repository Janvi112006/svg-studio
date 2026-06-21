"use client";

import type { MouseEvent } from "react";
import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import type { SceneGraph } from "@/lib/svg/scene-graph";

interface SceneNodeRendererProps {
  graph: SceneGraph;
  nodeId: string;
  selectedNodeIds: string[];
  onNodeClick?: (nodeId: string) => void;
}

/**
 * Maps the one SVG/React naming mismatch we need to handle (class ->
 * className); every other attribute (including kebab-case ones like
 * stroke-width) passes through unchanged — React sets those directly
 * on the SVG element without requiring camelCase.
 */
export function toReactProps(attributes: Record<string, string>): Record<string, string> {
  if (!("class" in attributes)) return attributes;
  const { class: classAttr, ...rest } = attributes;
  return { ...rest, className: classAttr };
}

/**
 * Pure, store-independent recursive renderer — exported separately from
 * the default-ish `SvgRenderer` below so it can be unit-tested with a
 * hand-built SceneGraph and no Zustand wiring at all.
 */
export function SceneNodeRenderer({ graph, nodeId, selectedNodeIds, onNodeClick }: SceneNodeRendererProps) {
  const node = graph.nodes[nodeId];
  if (!node) return null;

  /**
   * Re-bind the now-narrowed value to a fresh `const`. This is the fix,
   * not a workaround: the `if (!node) return null` guard above narrows
   * `node` for code inline in this control-flow path, but `handleClick`
   * below is a separate function DECLARATION — TypeScript does not
   * propagate that narrowing into it, since closures are analyzed
   * somewhat independently of the enclosing flow. `currentNode`, by
   * contrast, is typed `SceneNode` directly from its initializer, so
   * there's no union to "lose" when a closure captures it.
   */
  const currentNode = node;

  const children = currentNode.childrenIds.map((childId) => (
    <SceneNodeRenderer
      key={childId}
      graph={graph}
      nodeId={childId}
      selectedNodeIds={selectedNodeIds}
      onNodeClick={onNodeClick}
    />
  ));

  // The document root is itself type "svg" — rendered as a <g> here
  // since we're already inside the CanvasWorkspace's own outer <svg>;
  // every other node type maps directly to its real SVG element.
  if (currentNode.type === "svg") {
    return <g data-node-id={currentNode.id}>{children}</g>;
  }

  const isSelected = selectedNodeIds.includes(currentNode.id);

  function handleClick(event: MouseEvent) {
    event.stopPropagation();
    onNodeClick?.(currentNode.id);
  }

  const commonProps = {
    "data-node-id": currentNode.id,
    "data-selected": isSelected ? "true" : undefined,
    onClick: onNodeClick ? handleClick : undefined,
    style: onNodeClick ? { cursor: "pointer" } : undefined,
  };

  const attrs = toReactProps(currentNode.attributes);

  switch (currentNode.type) {
    case "g":
      return (
        <g {...attrs} {...commonProps}>
          {children}
        </g>
      );
    case "rect":
      return <rect {...attrs} {...commonProps} />;
    case "circle":
      return <circle {...attrs} {...commonProps} />;
    case "ellipse":
      return <ellipse {...attrs} {...commonProps} />;
    case "line":
      return <line {...attrs} {...commonProps} />;
    case "path":
      return <path {...attrs} {...commonProps} />;
    case "polygon":
      return <polygon {...attrs} {...commonProps} />;
    case "polyline":
      return <polyline {...attrs} {...commonProps} />;
    case "text":
      return (
        <text {...attrs} {...commonProps}>
          {currentNode.textContent}
        </text>
      );
    default:
      // Unsupported/unrendered node types (defs, gradients, stops, ...)
      // contribute nothing visually yet — they still exist in the graph
      // and survive save/load, just aren't drawn until a later phase
      // needs them rendered.
      return null;
  }
}

/** Store-connected entry point — reads the live scene graph + selection and renders from the document root. */
export function SvgRenderer() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const selectedNodeIds = useSelectionStore((s) => s.selectedNodeIds);
  const select = useSelectionStore((s) => s.select);

  return (
    <SceneNodeRenderer
      graph={sceneGraph}
      nodeId={sceneGraph.rootId}
      selectedNodeIds={selectedNodeIds}
      onNodeClick={(nodeId) => select([nodeId])}
    />
  );
}
