import type { SceneNode } from "./scene-graph";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 2D affine transform matrix, SVG-convention order: [a c e; b d f; 0 0 1]. */
export interface Matrix {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const IDENTITY_MATRIX: Matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

export function translateMatrix(tx: number, ty: number): Matrix {
  return { a: 1, b: 0, c: 0, d: 1, e: tx, f: ty };
}

export function scaleMatrix(sx: number, sy: number = sx): Matrix {
  return { a: sx, b: 0, c: 0, d: sy, e: 0, f: 0 };
}

export function rotateMatrix(angleDegrees: number): Matrix {
  const rad = (angleDegrees * Math.PI) / 180;
  return { a: Math.cos(rad), b: Math.sin(rad), c: -Math.sin(rad), d: Math.cos(rad), e: 0, f: 0 };
}

/** Standard matrix multiplication, m1 applied after m2 (m1 ∘ m2). */
export function multiplyMatrices(m1: Matrix, m2: Matrix): Matrix {
  return {
    a: m1.a * m2.a + m1.c * m2.b,
    b: m1.b * m2.a + m1.d * m2.b,
    c: m1.a * m2.c + m1.c * m2.d,
    d: m1.b * m2.c + m1.d * m2.d,
    e: m1.a * m2.e + m1.c * m2.f + m1.e,
    f: m1.b * m2.e + m1.d * m2.f + m1.f,
  };
}

export function applyMatrixToPoint(m: Matrix, point: { x: number; y: number }): { x: number; y: number } {
  return {
    x: m.a * point.x + m.c * point.y + m.e,
    y: m.b * point.x + m.d * point.y + m.f,
  };
}

/**
 * Bounding box for primitive shapes ONLY — rect, circle, ellipse, line.
 * Returns null for every other type (path, polygon, text, g, ...),
 * including types that look "easy" like polygon — by design, not as an
 * oversight. A path's `d` attribute (and polygon/polyline's `points`)
 * requires real command/coordinate-list parsing to do correctly, and a
 * wrong bounding box is worse than an honest null for things like
 * selection handles. This gets revisited once a feature (canvas
 * selection in Phase 5, or export in Phase 9) actually needs it.
 */
export function getBoundingBox(node: SceneNode): BoundingBox | null {
  const attrs = node.attributes;

  switch (node.type) {
    case "rect": {
      const x = parseFloat(attrs.x ?? "0");
      const y = parseFloat(attrs.y ?? "0");
      const width = parseFloat(attrs.width ?? "0");
      const height = parseFloat(attrs.height ?? "0");
      if ([x, y, width, height].some(Number.isNaN)) return null;
      return { x, y, width, height };
    }

    case "circle": {
      const cx = parseFloat(attrs.cx ?? "0");
      const cy = parseFloat(attrs.cy ?? "0");
      const r = parseFloat(attrs.r ?? "0");
      if ([cx, cy, r].some(Number.isNaN)) return null;
      return { x: cx - r, y: cy - r, width: r * 2, height: r * 2 };
    }

    case "ellipse": {
      const cx = parseFloat(attrs.cx ?? "0");
      const cy = parseFloat(attrs.cy ?? "0");
      const rx = parseFloat(attrs.rx ?? "0");
      const ry = parseFloat(attrs.ry ?? "0");
      if ([cx, cy, rx, ry].some(Number.isNaN)) return null;
      return { x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2 };
    }

    case "line": {
      const x1 = parseFloat(attrs.x1 ?? "0");
      const y1 = parseFloat(attrs.y1 ?? "0");
      const x2 = parseFloat(attrs.x2 ?? "0");
      const y2 = parseFloat(attrs.y2 ?? "0");
      if ([x1, y1, x2, y2].some(Number.isNaN)) return null;
      return {
        x: Math.min(x1, x2),
        y: Math.min(y1, y2),
        width: Math.abs(x2 - x1),
        height: Math.abs(y2 - y1),
      };
    }

    default:
      return null;
  }
}
