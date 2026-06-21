"use client";

import { useRef, useState } from "react";
import type { MouseEvent, WheelEvent } from "react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { useEditorStore } from "@/stores/editor-store";
import { useSelectionStore } from "@/stores/selection-store";
import { requireNode } from "@/lib/svg/scene-graph";
import { MIN_ZOOM, MAX_ZOOM, computeFitToScreenViewport } from "@/lib/svg/viewport";
import { SvgRenderer } from "./svg-renderer";
import { SelectionOverlay } from "./selection-overlay";

const GRID_SIZE = 20;
const ZOOM_STEP = 1.2;
/** Below this drag distance (px), a mousedown+mouseup on empty canvas counts as a click (deselect), not a pan. */
const DRAG_THRESHOLD = 4;

export function CanvasWorkspace() {
  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const viewport = useEditorStore((s) => s.viewport);
  const setViewport = useEditorStore((s) => s.setViewport);
  const clearSelection = useSelectionStore((s) => s.clearSelection);

  const [showGrid, setShowGrid] = useState(true);
  const dragState = useRef({ active: false, startX: 0, startY: 0, startPanX: 0, startPanY: 0, moved: false });
  const containerRef = useRef<HTMLDivElement>(null);

  const root = requireNode(sceneGraph, sceneGraph.rootId);
  const docWidth = parseFloat(root.attributes.width ?? "800") || 800;
  const docHeight = parseFloat(root.attributes.height ?? "600") || 600;
  const isEmpty = root.childrenIds.length === 0;

  function zoomBy(factor: number) {
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, viewport.zoom * factor));
    setViewport({ zoom: nextZoom });
  }

  function handleFitToScreen() {
    const container = containerRef.current;
    if (!container) return;
    const { width, height } = container.getBoundingClientRect();
    setViewport(computeFitToScreenViewport(width, height, docWidth, docHeight));
  }

  function handleWheel(event: WheelEvent<SVGSVGElement>) {
    event.preventDefault();
    zoomBy(event.deltaY > 0 ? 1 / ZOOM_STEP : ZOOM_STEP);
  }

  function handleMouseDown(event: MouseEvent<SVGSVGElement>) {
    dragState.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: viewport.panX,
      startPanY: viewport.panY,
      moved: false,
    };
  }

  function handleMouseMove(event: MouseEvent<SVGSVGElement>) {
    if (!dragState.current.active) return;
    const dx = event.clientX - dragState.current.startX;
    const dy = event.clientY - dragState.current.startY;
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
      dragState.current.moved = true;
    }
    setViewport({ panX: dragState.current.startPanX + dx, panY: dragState.current.startPanY + dy });
  }

  function handleMouseUp() {
    dragState.current.active = false;
  }

  /** Attached to the grid/background rects only (not to shapes) — clicking empty canvas deselects, unless that "click" was actually the tail end of a pan drag. */
  function handleBackgroundClick() {
    if (!dragState.current.moved) {
      clearSelection();
    }
  }

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-white">
      <div className="absolute right-3 top-3 z-10 flex gap-2">
        <button
          type="button"
          onClick={() => setShowGrid((value) => !value)}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
        >
          {showGrid ? "Hide grid" : "Show grid"}
        </button>
        <div className="flex items-center rounded-md border border-border bg-background">
          <button
            type="button"
            onClick={() => zoomBy(1 / ZOOM_STEP)}
            aria-label="Zoom out"
            className="px-2 py-1 text-muted-foreground hover:bg-accent"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="px-1 text-xs text-muted-foreground">{Math.round(viewport.zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => zoomBy(ZOOM_STEP)}
            aria-label="Zoom in"
            className="px-2 py-1 text-muted-foreground hover:bg-accent"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
        <button
          type="button"
          onClick={handleFitToScreen}
          aria-label="Fit to screen"
          className="flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Fit
        </button>
        <button
          type="button"
          onClick={() => setViewport({ zoom: 1, panX: 0, panY: 0 })}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
        >
          Reset
        </button>
      </div>

      {isEmpty && (
        <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Your canvas is empty — add a shape from the toolbar above, or import an SVG file.
          </p>
        </div>
      )}

      <svg
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {showGrid && (
          <defs>
            <pattern id="canvas-grid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
              <path
                d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
                fill="none"
                stroke="#e5e5e5"
                strokeWidth={1}
              />
            </pattern>
          </defs>
        )}

        <g transform={`translate(${viewport.panX}, ${viewport.panY}) scale(${viewport.zoom})`}>
          {showGrid && (
            <rect
              x={-2000}
              y={-2000}
              width={4000}
              height={4000}
              fill="url(#canvas-grid)"
              onClick={handleBackgroundClick}
            />
          )}

          <rect
            x={0}
            y={0}
            width={docWidth}
            height={docHeight}
            fill="white"
            stroke="#d4d4d8"
            strokeWidth={1 / viewport.zoom}
            onClick={handleBackgroundClick}
          />

          <SvgRenderer />
          <SelectionOverlay />
        </g>
      </svg>
    </div>
  );
}
