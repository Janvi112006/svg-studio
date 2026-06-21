"use client";

import { useRef, useState } from "react";
import { Upload, FileDown, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/stores/editor-store";
import { useProjectStore } from "@/stores/project-store";
import { useHistoryStore } from "@/stores/history-store";
import { useSelectionStore } from "@/stores/selection-store";
import { requireNode } from "@/lib/svg/scene-graph";
import { serializeSceneGraphToSvg } from "@/lib/svg/serializer";
import { parseAndValidateSvg } from "@/lib/svg/code-sync";
import { svgStringToPngBlob } from "@/lib/export/raster";
import { downloadBlob } from "@/lib/export/download";
import { withExtension } from "@/lib/export/filename";

export function ImportExportControls() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExportingPng, setIsExportingPng] = useState(false);

  const sceneGraph = useEditorStore((s) => s.sceneGraph);
  const loadSceneGraph = useEditorStore((s) => s.loadSceneGraph);
  const resetHistory = useHistoryStore((s) => s.reset);
  const clearSelection = useSelectionStore((s) => s.clearSelection);
  const documentName = useProjectStore((s) => s.currentProject?.name ?? "untitled");

  function handleImportClick() {
    setError(null);
    fileInputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow re-importing the same file again later
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const result = parseAndValidateSvg(text);
      if (!result.success) {
        setError(result.error);
        return;
      }

      setError(null);
      clearSelection();
      loadSceneGraph(result.graph);
      // Importing replaces the whole document — same as opening a
      // different file — so the old undo history no longer applies.
      resetHistory(result.graph);
    };
    reader.onerror = () => setError("Failed to read the selected file.");
    reader.readAsText(file);
  }

  function handleExportSvg() {
    const svgString = serializeSceneGraphToSvg(sceneGraph);
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    downloadBlob(blob, withExtension(documentName, "svg"));
  }

  async function handleExportPng() {
    setError(null);
    setIsExportingPng(true);
    try {
      const root = requireNode(sceneGraph, sceneGraph.rootId);
      const width = parseFloat(root.attributes.width ?? "800") || 800;
      const height = parseFloat(root.attributes.height ?? "600") || 600;
      const svgString = serializeSceneGraphToSvg(sceneGraph);
      const blob = await svgStringToPngBlob(svgString, width, height);
      downloadBlob(blob, withExtension(documentName, "png"));
    } catch {
      setError("Failed to export PNG.");
    } finally {
      setIsExportingPng(false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <input
        ref={fileInputRef}
        type="file"
        accept=".svg,image/svg+xml"
        className="hidden"
        onChange={handleFileChange}
        aria-label="Import SVG file"
      />
      <Button variant="outline" size="sm" onClick={handleImportClick}>
        <Upload className="mr-1.5 h-4 w-4" />
        Import SVG
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportSvg}>
        <FileDown className="mr-1.5 h-4 w-4" />
        Export SVG
      </Button>
      <Button variant="outline" size="sm" disabled={isExportingPng} onClick={handleExportPng}>
        <ImageIcon className="mr-1.5 h-4 w-4" />
        {isExportingPng ? "Exporting…" : "Export PNG"}
      </Button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
