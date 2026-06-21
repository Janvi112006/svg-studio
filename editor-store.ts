/**
 * Re-exports the local-storage document types under the names the UI
 * already uses ("project" = "the SVG document the user is working
 * on" — kept for continuity with existing component names rather than
 * a cosmetic rename).
 */
export type { LocalDocumentMeta as ProjectSummary, LocalDocument as ProjectDetail } from "@/lib/storage/local-documents";
