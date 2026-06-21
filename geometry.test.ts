/**
 * Allow-lists for SVG sanitization. Deliberately conservative for Phase 4:
 * - No <script>, <foreignObject>, <image>, or <animate*> — each is a real
 *   attack surface (script execution, embedded HTML, external resource
 *   loading, timing-based DoS) and none are required by the editor yet.
 *   Expand this list deliberately in a later phase if/when a feature
 *   actually needs one of them, rather than allowing it preemptively.
 */
export const ALLOWED_TAGS = new Set([
  "svg",
  "g",
  "rect",
  "circle",
  "ellipse",
  "line",
  "path",
  "polygon",
  "polyline",
  "text",
  "tspan",
  "defs",
  "title",
  "desc",
  "linearGradient",
  "radialGradient",
  "stop",
  "clipPath",
  "use",
]);

export const ALLOWED_ATTRIBUTES = new Set([
  "id",
  "class",
  "width",
  "height",
  "viewBox",
  "xmlns",
  "x",
  "y",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x1",
  "y1",
  "x2",
  "y2",
  "d",
  "points",
  "fill",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "opacity",
  "fill-opacity",
  "stroke-opacity",
  "transform",
  "font-family",
  "font-size",
  "font-weight",
  "text-anchor",
  "offset",
  "stop-color",
  "stop-opacity",
  "gradientUnits",
  "gradientTransform",
  "clip-path",
  "href",
  "xlink:href",
]);

/** Catches `javascript:`-style URIs in href/xlink:href attribute values. */
export const DANGEROUS_ATTRIBUTE_VALUE_PATTERN = /javascript:/i;
