/**
 * Triggers a browser download for an arbitrary Blob via a temporary
 * anchor element. Not unit-tested directly — it's a thin, well-
 * established browser API pattern (create object URL, click a
 * synthetic anchor, revoke), and jsdom's anchor `.click()` doesn't
 * actually trigger a real download to meaningfully assert against. The
 * logic feeding it (sanitizeFileName, serializeSceneGraphToSvg,
 * parseAndValidateSvg) is fully tested.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
