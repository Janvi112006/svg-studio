"use client";

import dynamic from "next/dynamic";
import { useCodeEditorSync } from "@/hooks/use-code-editor-sync";

/**
 * Dynamically imported with ssr:false — monaco-editor touches
 * window/navigator at module-evaluation time and cannot run during
 * Next.js server rendering. This is the standard, documented pattern
 * for using @monaco-editor/react inside Next.js App Router.
 *
 * Not unit-tested directly: Monaco depends on Web Workers,
 * ResizeObserver, and other browser APIs that aren't meaningfully
 * mockable in jsdom. Everything it depends on (useCodeEditorSync,
 * parseAndValidateSvg) IS fully unit-tested — this component is
 * intentionally a thin, logic-free wrapper around that.
 */
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      Loading code editor…
    </div>
  ),
});

export function CodeEditor() {
  const { text, error, applyText } = useCodeEditorSync();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border bg-background px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">SVG Source</span>
        {error ? (
          <span className="text-xs text-destructive" role="alert">
            {error}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">Synced with canvas</span>
        )}
      </div>
      <div className="flex-1">
        <MonacoEditor
          language="xml"
          value={text}
          onChange={(value) => applyText(value ?? "")}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: "on",
            scrollBeyondLastLine: false,
          }}
        />
      </div>
    </div>
  );
}
