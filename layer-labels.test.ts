import { createNode, type SceneNode } from "./scene-graph";

export type CreatableShapeType = "rect" | "circle" | "ellipse" | "line" | "text";

const ACCENT_FILL = "#6d5bd0";

/**
 * Default attributes for newly created shapes — centered-ish in the
 * default 800x600 document (see createEmptySceneGraph) so a new shape
 * is immediately visible without the user needing to pan/zoom to find
 * it. Purely additive to the SVG engine (new file, not a modification
 * of scene-graph.ts) and itself framework-agnostic/pure, consistent
 * with the rest of lib/svg.
 */
export function createDefaultShapeNode(type: CreatableShapeType): SceneNode {
  switch (type) {
    case "rect":
      return createNode("rect", {
        x: "320",
        y: "220",
        width: "160",
        height: "120",
        fill: ACCENT_FILL,
      });
    case "circle":
      return createNode("circle", {
        cx: "400",
        cy: "300",
        r: "70",
        fill: ACCENT_FILL,
      });
    case "ellipse":
      return createNode("ellipse", {
        cx: "400",
        cy: "300",
        rx: "90",
        ry: "60",
        fill: ACCENT_FILL,
      });
    case "line":
      return createNode("line", {
        x1: "320",
        y1: "300",
        x2: "480",
        y2: "300",
        stroke: ACCENT_FILL,
        "stroke-width": "4",
      });
    case "text":
      return createNode(
        "text",
        {
          x: "320",
          y: "300",
          fill: ACCENT_FILL,
          "font-size": "24",
        },
        "Text",
      );
  }
}
