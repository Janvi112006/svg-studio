import type { SceneGraph } from "./scene-graph";

/**
 * No parsing library is used here, deliberately — unlike parsing
 * (parser.ts), going from our own normalized graph to a string is
 * simple enough to hand-write correctly (attribute escaping is the only
 * real subtlety), and doing so keeps this module dependency-free.
 */
export function serializeSceneGraphToSvg(graph: SceneGraph): string {
  return serializeNode(graph, graph.rootId);
}

function serializeNode(graph: SceneGraph, nodeId: string): string {
  const node = graph.nodes[nodeId];
  if (!node) {
    throw new Error(`serializeSceneGraphToSvg: node "${nodeId}" not found in graph`);
  }

  const attributeEntries = Object.entries(node.attributes);
  const attributeString = attributeEntries
    .map(([key, value]) => `${key}="${escapeAttributeValue(value)}"`)
    .join(" ");
  const openTag = attributeString ? `<${node.type} ${attributeString}` : `<${node.type}`;

  const childrenMarkup = node.childrenIds.map((childId) => serializeNode(graph, childId)).join("");
  const textMarkup = node.textContent ? escapeTextContent(node.textContent) : "";
  const innerContent = textMarkup + childrenMarkup;

  if (!innerContent) {
    return `${openTag} />`;
  }
  return `${openTag}>${innerContent}</${node.type}>`;
}

function escapeAttributeValue(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeTextContent(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
