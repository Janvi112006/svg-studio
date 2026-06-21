/**
 * Strips characters that are illegal (or just troublesome) in
 * filenames across Windows/macOS/Linux, collapses whitespace, and
 * falls back to "untitled" for empty/all-illegal input — so an export
 * never silently produces a blank or browser-rejected filename.
 */
export function sanitizeFileName(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned.length > 0 ? cleaned : "untitled";
}

export function withExtension(name: string, extension: string): string {
  const base = sanitizeFileName(name);
  return `${base}.${extension}`;
}
