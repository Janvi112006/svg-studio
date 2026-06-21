import { traverse, type SceneGraph } from "./scene-graph";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Generates a friendly, stable-within-a-render label per node id —
 * "Rect 1", "Circle 1", "Rect 2", numbered sequentially per type in
 * document order. Nodes have no user-assigned name field, so this is
 * the simplest scheme that's still meaningfully distinguishable in the
 * layers panel without adding a "name" concept to the scene graph
 * model itself.
 */
export function buildLayerLabels(graph: SceneGraph): Record<string, string> {
  const counts: Record<string, number> = {};
  const labels: Record<string, string> = {};

  traverse(graph, graph.rootId, (node) => {
    if (node.id === graph.rootId) {
      labels[node.id] = "Canvas";
      return;
    }
    const nextCount = (counts[node.type] ?? 0) + 1;
    counts[node.type] = nextCount;
    labels[node.id] = `${capitalize(node.type)} ${nextCount}`;
  });

  return labels;
}
