import { parseSvgToSceneGraph, SvgParseError } from "./parser";
import { sanitizeSceneGraph } from "./sanitizer";
import type { SceneGraph } from "./scene-graph";

export interface ParseAndValidateSuccess {
  success: true;
  graph: SceneGraph;
  removedTags: string[];
  removedAttributes: string[];
}

export interface ParseAndValidateFailure {
  success: false;
  error: string;
}

export type ParseAndValidateResult = ParseAndValidateSuccess | ParseAndValidateFailure;

/**
 * Wraps parse + sanitize behind a single discriminated-union result so
 * callers (the code editor sync hook, and potentially the existing
 * /api/svg/parse route in a future refactor) never have to catch thrown
 * exceptions themselves — just check `.success`. This is the
 * "validation feedback" path for Phase 6: malformed or unsafe input
 * never reaches editor-store, it's reported as `.error` instead, and
 * the caller decides what to do (the code editor shows it inline and
 * leaves the canvas untouched).
 */
export function parseAndValidateSvg(svgString: string): ParseAndValidateResult {
  if (svgString.trim().length === 0) {
    return { success: false, error: "SVG source cannot be empty." };
  }

  try {
    const rawGraph = parseSvgToSceneGraph(svgString);
    const { graph, removedTags, removedAttributes } = sanitizeSceneGraph(rawGraph);
    return { success: true, graph, removedTags, removedAttributes };
  } catch (error) {
    if (error instanceof SvgParseError) {
      return { success: false, error: error.message };
    }
    return { success: false, error: "Failed to parse SVG." };
  }
}
