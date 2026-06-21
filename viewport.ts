import Link from "next/link";
import { PenTool, Code2, Layers, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const highlights = [
  { icon: PenTool, label: "Visual canvas editor with shapes, selection, and an inspector" },
  { icon: Code2, label: "Live-synced SVG code editor with validation feedback" },
  { icon: Layers, label: "Layers panel with drag-and-drop reordering" },
  { icon: Download, label: "Import/export SVG and PNG, undo/redo, all client-side" },
];

export default function MarketingHomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">SVG Studio</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Design, generate, and export SVGs — visually or in code. Runs entirely in your browser;
          nothing you create here leaves your device.
        </p>
      </div>

      <ul className="flex max-w-sm flex-col gap-2 text-left">
        {highlights.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-2 text-sm text-muted-foreground">
            <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <Button asChild>
        <Link href="/dashboard">Open Studio</Link>
      </Button>
    </main>
  );
}
