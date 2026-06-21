export type { SceneNode, SceneGraph } from "./scene-graph";
export {
  SceneGraphError,
  generateNodeId,
  createEmptySceneGraph,
  createNode,
  findNodeById,
  requireNode,
  traverse,
  getDescendantIds,
  insertNode,
  insertSubtree,
  removeNode,
  updateNodeAttributes,
  reparentNode,
  cloneSubtree,
  offsetNode,
} from "./scene-graph";

export { SvgParseError, parseSvgToSceneGraph } from "./parser";
export { serializeSceneGraphToSvg } from "./serializer";

export type { SanitizeReport, SanitizeStringResult, SanitizeGraphResult } from "./sanitizer";
export { sanitizeSvgString, sanitizeSceneGraph } from "./sanitizer";

export type { BoundingBox, Matrix } from "./geometry";
export {
  IDENTITY_MATRIX,
  translateMatrix,
  scaleMatrix,
  rotateMatrix,
  multiplyMatrices,
  applyMatrixToPoint,
  getBoundingBox,
} from "./geometry";

export { ALLOWED_TAGS, ALLOWED_ATTRIBUTES, DANGEROUS_ATTRIBUTE_VALUE_PATTERN } from "./constants";

export type { CreatableShapeType } from "./shape-defaults";
export { createDefaultShapeNode } from "./shape-defaults";

export type { ParseAndValidateResult, ParseAndValidateSuccess, ParseAndValidateFailure } from "./code-sync";
export { parseAndValidateSvg } from "./code-sync";

export { buildLayerLabels } from "./layer-labels";

export type { Viewport } from "./viewport";
export { MIN_ZOOM, MAX_ZOOM, computeFitToScreenViewport } from "./viewport";
