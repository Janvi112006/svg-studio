"use client";

import { useState } from "react";
import type { DragEvent } from "react";
import { Copy, Trash2 } from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { buildLayerLabels } from "@/lib/svg/layer-labels";
import { duplicateSelectedNodes } from "@/hooks/editor-actions";
import { cn } from "@/lib/utils/cn";
import type { SceneGraph } from "@/lib/svg/scene-graph";

interface LayerRowProps {
  graph: SceneGraph;
  nodeId: string;
  labels: Record<string, string>;
  depth: number;
  selectedNodeIds: string[];
  draggedId: string | null;
  onSelect: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
  onDrop: (targetId: string) => void;
  onDragEnd: () => void;
}

function LayerRow({
  graph,
  nodeId,
  labels,
  depth,
  selectedNodeIds,
  draggedId,
  onSelect,
  onDuplicate,
  onDelete,
  onDragStart,
  onDrop,
  onDragEnd,
}: LayerRowProps) {
  const node = graph.nodes[nodeId];
  if (!node) return null;

  const isRoot = nodeId === graph.rootId;
  const isSelected = selectedNodeIds.includes(nodeId);
  const isDropTarget = draggedId !== null && draggedId !== nodeId;
  const label = labels[nodeId] ?? node.type;

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!isDropTarget) return;
    event.preventDefault();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (!isDropTarget) return;
    event.preventDefault();
    event.stopPropagation();
    onDrop(nodeId);
  }

  return (
    <div>
      <div
        draggable={!isRoot}
        onDragStart={(event) => {
          event.stopPropagation();
          onDragStart(nodeId);
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onDragEnd={onDragEnd}
        onClick={() => onSelect(nodeId)}
        style={{ paddingLeft: 8 + depth * 16 }}
        className={cn(
          "group flex items-center justify-between gap-1 rounded py-1 pr-1 text-sm",
          isSelected ? "bg-accent text-accent-foreground" : "hover:bg-accent/50",
          !isRoot && "cursor-grab",
        )}
      >
        <span className="truncate">{label}</span>
        {!isRoot && (
          <span className="hidden items-center gap-0.5 group-hover:flex">
            <button
              type="button"
              aria-label={`Duplicate ${label}`}
              onClick={(event) => {
                event.stopPropagation();
                onDuplicate(nodeId);
              }}
              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${label}`}
              onClick={(event) => {
                event.stopPropagation();
                onDelete(nodeId);
              }}
              className="rounded p-0.5 text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </span>
        )}
      </div>
      {node.childrenIds.map((childId) => (
        <LayerRow
          key={childId}
          graph={graph}
          nodeId={childId}
          labels={labels}
          depth={depth + 1}
          selectedNodeIds={selectedNodeIds}
          draggedId={draggedId}
          onSelect={onSelect}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onDragStart={onDragStart}
          onDrop={onDrop}
          onDragEnd={onDragEnd}
        />
      ))}
    </div>
  );
}

export function LayersPanel() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const reparentNode = useEditorStore((s) => s.reparentNode);
  const removeNode = useEditorStore((s) => s.removeNode);
  const selectedNodeIds = useSelectionStore((s) => s.selectedNodeIds);
  const select = useSelectionStore((s) => s.select);
  const clearSelection = useSelectionStore((s) => s.clearSelection);

  const [draggedId, setDraggedId] = useState<string | null>(null);

  const root = sceneGraph.nodes[sceneGraph.rootId];
  const hasLayers = Boolean(root && root.childrenIds.length > 0);
  const labels = buildLayerLabels(sceneGraph);

  function handleDrop(targetId: string) {
    const draggedNodeId = draggedId;
    setDraggedId(null);
    if (!draggedNodeId || draggedNodeId === targetId) return;

    const targetNode = sceneGraph.nodes[targetId];
    if (!targetNode) return;

    let newParentId: string;
    let index: number | undefined;

    if (targetId === sceneGraph.rootId) {
      newParentId = sceneGraph.rootId;
      index = undefined; // append to end of the document
    } else {
      newParentId = targetNode.parentId ?? sceneGraph.rootId;
      const parent = sceneGraph.nodes[newParentId];
      index = parent ? parent.childrenIds.indexOf(targetId) : undefined;
    }

    try {
      reparentNode(draggedNodeId, newParentId, index);
    } catch {
      // Invalid move (e.g. dropping a node onto its own descendant) —
      // scene-graph.ts's reparentNode already guards against this and
      // throws; silently no-op rather than crash the panel.
    }
  }

  function handleDelete(id: string) {
    if (id === sceneGraph.rootId) return;
    removeNode(id);
    clearSelection();
  }

  if (!hasLayers) {
    return (
      <aside className="flex w-56 flex-col border-r border-border bg-card p-3">
        <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">Layers</p>
        <p className="text-sm text-muted-foreground">No layers yet — add a shape to see it here.</p>
      </aside>
    );
  }

  return (
    <aside className="flex w-56 flex-col overflow-y-auto border-r border-border bg-card p-2">
      <p className="mb-1 px-2 text-xs font-medium uppercase text-muted-foreground">Layers</p>
      <LayerRow
        graph={sceneGraph}
        nodeId={sceneGraph.rootId}
        labels={labels}
        depth={0}
        selectedNodeIds={selectedNodeIds}
        draggedId={draggedId}
        onSelect={(id) => select([id])}
        onDuplicate={(id) => {
          select([id]);
          duplicateSelectedNodes();
        }}
        onDelete={handleDelete}
        onDragStart={setDraggedId}
        onDrop={handleDrop}
        onDragEnd={() => setDraggedId(null)}
      />
    </aside>
  );
}
