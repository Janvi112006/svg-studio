import { createEmptySceneGraph, type SceneGraph } from "@/lib/svg/scene-graph";

export interface LocalDocumentMeta {
  id: string;
  name: string;
  updatedAt: string;
  createdAt: string;
  /**
   * Monotonically increasing, persisted alongside each document and
   * bumped on every create/save — used purely as a deterministic sort
   * tie-breaker (see listDocuments below). `updatedAt` alone isn't
   * enough: `Date.toISOString()` has only millisecond resolution, and
   * two documents created back-to-back (in code, or in a fast test)
   * can land on the exact same millisecond. Array.prototype.sort is
   * stable, so a tie falls back to original array order — which is
   * creation order, the *opposite* of "most recently touched first."
   * `sequence` is derived from the max value already in storage
   * (`nextSequence` below), not a fresh in-memory counter, so it stays
   * correctly monotonic across page reloads too.
   */
  sequence: number;
}

export interface LocalDocument extends LocalDocumentMeta {
  sceneGraph: SceneGraph;
}

const STORAGE_KEY = "svg-studio:documents";

/**
 * This module is the entire "backend" for SVG Studio — there is no
 * server, no database. Every function guards against running outside a
 * browser (`typeof window === "undefined"`) so it's safe to import
 * anywhere, including from code that might execute during SSR, even
 * though actual usage is from client components.
 */
function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

let idCounter = 0;
function generateId(): string {
  idCounter += 1;
  return `doc_${Date.now()}_${idCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Grounded in persisted state (not a transient module-level counter), so it survives page reloads correctly. */
function nextSequence(documents: LocalDocument[]): number {
  return documents.reduce((max, doc) => Math.max(max, doc.sequence ?? 0), 0) + 1;
}

function readAll(): LocalDocument[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LocalDocument[];
  } catch {
    // Corrupted/unreadable storage shouldn't crash the app — treat it
    // as "no saved documents" rather than throwing.
    return [];
  }
}

function writeAll(documents: LocalDocument[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
}

/**
 * Metadata only (no sceneGraph payload) — cheap to list. Sorted by
 * `updatedAt` descending (most-recently-touched first); on a tie,
 * `sequence` descending breaks it deterministically rather than
 * leaving the result up to whatever order Array.sort's stability
 * happens to preserve.
 */
export function listDocuments(): LocalDocumentMeta[] {
  return readAll()
    .map(({ sceneGraph: _sceneGraph, ...meta }) => meta)
    .sort((a, b) => {
      const updatedDiff = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      if (updatedDiff !== 0) return updatedDiff;
      return (b.sequence ?? 0) - (a.sequence ?? 0);
    });
}

export function getDocument(id: string): LocalDocument | undefined {
  return readAll().find((doc) => doc.id === id);
}

export function createDocument(name: string): LocalDocument {
  const now = new Date().toISOString();
  const documents = readAll();

  const document: LocalDocument = {
    id: generateId(),
    name,
    sceneGraph: createEmptySceneGraph(),
    createdAt: now,
    updatedAt: now,
    sequence: nextSequence(documents),
  };

  documents.push(document);
  writeAll(documents);

  return document;
}

/** Upserts by id — used both for renames and for saving canvas/code edits. */
export function saveDocument(id: string, updates: Partial<Pick<LocalDocument, "name" | "sceneGraph">>): LocalDocument | null {
  const documents = readAll();
  const index = documents.findIndex((doc) => doc.id === id);
  if (index === -1) return null;

  const existing = documents[index];
  if (!existing) return null;

  const updated: LocalDocument = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
    sequence: nextSequence(documents),
  };
  documents[index] = updated;
  writeAll(documents);

  return updated;
}

export function deleteDocument(id: string): void {
  writeAll(readAll().filter((doc) => doc.id !== id));
}
