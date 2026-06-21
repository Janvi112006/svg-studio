"use client";

import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { findNodeById, type SceneNode } from "@/lib/svg/scene-graph";
import { getBoundingBox } from "@/lib/svg/geometry";
import { toReactProps } from "./svg-renderer";

const SELECTION_COLOR = "#6d5bd0";

interface HighlightShapeProps {
  node: SceneNode;
  strokeWidth: number;
}

/**
 * Re-renders the SAME element (same type + attributes) as an outline-only
 * overlay (no fill, accent stroke). This works for ANY node type —
 * including path/g/text — because it doesn't need a numeric bounding
 * box, just the node's own geometry-defining attributes. Returns null
 * for types with no single rentable outline (g, text, svg) — selection
 * is still tracked for those, just not outlined here.
 */
function HighlightShape({ node, strokeWidth }: HighlightShapeProps) {
  const attrs = toReactProps(node.attributes);
  const highlightProps = { fill: "none", stroke: SELECTION_COLOR, strokeWidth };

  switch (node.type) {
    case "rect":
      return <rect {...attrs} {...highlightProps} />;
    case "circle":
      return <circle {...attrs} {...highlightProps} />;
    case "ellipse":
      return <ellipse {...attrs} {...highlightProps} />;
    case "line":
      return <line {...attrs} {...highlightProps} />;
    case "path":
      return <path {...attrs} {...highlightProps} />;
    case "polygon":
      return <polygon {...attrs} {...highlightProps} />;
    case "polyline":
      return <polyline {...attrs} {...highlightProps} />;
    default:
      return null;
  }
}

interface SelectionHighlightProps {
  node: SceneNode;
  zoom: number;
}

/** Pure, store-independent — renders the highlight + (when computable) bounding-box handles for one selected node. */
export function SelectionHighlight({ node, zoom }: SelectionHighlightProps) {
  const bbox = getBoundingBox(node);
  const strokeWidth = 2 / zoom; // constant screen-space thickness regardless of zoom
  const handleSize = 6 / zoom;
  const dashLength = 4 / zoom;

  const corners = bbox
    ? [
        { x: bbox.x, y: bbox.y },
        { x: bbox.x + bbox.width, y: bbox.y },
        { x: bbox.x, y: bbox.y + bbox.height },
        { x: bbox.x + bbox.width, y: bbox.y + bbox.height },
      ]
    : [];

  return (
    <g pointerEvents="none">
      <HighlightShape node={node} strokeWidth={strokeWidth} />

      {bbox && (
        <>
          <rect
            x={bbox.x}
            y={bbox.y}
            width={bbox.width}
            height={bbox.height}
            fill="none"
            stroke={SELECTION_COLOR}
            strokeDasharray={`${dashLength} ${dashLength}`}
            strokeWidth={strokeWidth}
          />
          {corners.map((corner, i) => (
            <rect
              key={i}
              x={corner.x - handleSize / 2}
              y={corner.y - handleSize / 2}
              width={handleSize}
              height={handleSize}
              fill="white"
              stroke={SELECTION_COLOR}
              strokeWidth={strokeWidth}
            />
          ))}
        </>
      )}
    </g>
  );
}

/** Store-connected entry point — renders a SelectionHighlight for every currently selected node. */
export function SelectionOverlay() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const zoom = useEditorStore((s) => s.viewport.zoom);
  const selectedNodeIds = useSelectionStore((s) => s.selectedNodeIds);

  return (
    <>
      {selectedNodeIds.map((id) => {
        const node = findNodeById(sceneGraph, id);
        if (!node) return null;
        return <SelectionHighlight key={id} node={node} zoom={zoom} />;
      })}
    </>
  );
}
