import { XMLParser, XMLValidator } from "fast-xml-parser";
import { generateNodeId, type SceneGraph, type SceneNode } from "./scene-graph";

export class SvgParseError extends Error {}

/**
 * `preserveOrder: true` is the key choice here — fast-xml-parser's
 * default mode collapses same-tag siblings into arrays but loses the
 * real document order when *different* tags are mixed (e.g.
 * `<g><rect/><circle/><rect/></g>`), which would silently corrupt
 * editing order. Preserve-order mode instead returns an array of
 * `{ tagName: [...children], ":@": {...attributes} }` entries that
 * mirrors the document exactly, at the cost of a slightly more verbose
 * tree to walk below.
 */
const xmlParserOptions = {
  preserveOrder: true,
  ignoreAttributes: false,
  attributeNamePrefix: "",
  trimValues: true,
} as const;

type XmlAstEntry = Record<string, unknown> & { ":@"?: Record<string, unknown> };

export function parseSvgToSceneGraph(svgString: string): SceneGraph {
  // XMLParser.parse() is lenient by default and may not throw on malformed
  // input on its own — XMLValidator.validate() is fast-xml-parser's
  // documented mechanism for getting a reliable pass/fail + error detail,
  // so we run it explicitly rather than depending on parse()'s leniency.
  const validation = XMLValidator.validate(svgString);
  if (validation !== true) {
    throw new SvgParseError(`Failed to parse SVG: ${validation.err.msg} (line ${validation.err.line})`);
  }

  const parser = new XMLParser(xmlParserOptions);

  let ast: XmlAstEntry[];
  try {
    ast = parser.parse(svgString) as XmlAstEntry[];
  } catch (error) {
    throw new SvgParseError(`Failed to parse SVG: ${(error as Error).message}`);
  }

  if (!Array.isArray(ast)) {
    throw new SvgParseError("Failed to parse SVG: unexpected parser output");
  }

  const rootEntry = ast.find((entry) => "svg" in entry);
  if (!rootEntry) {
    throw new SvgParseError("No <svg> root element found");
  }

  const nodes: Record<string, SceneNode> = {};
  const rootId = buildNode(rootEntry, "svg", null, nodes);
  return { rootId, nodes };
}

function buildNode(
  entry: XmlAstEntry,
  tagName: string,
  parentId: string | null,
  nodes: Record<string, SceneNode>,
): string {
  const id = generateNodeId();

  const attributes: Record<string, string> = {};
  const attrBag = entry[":@"];
  if (attrBag) {
    for (const [key, value] of Object.entries(attrBag)) {
      attributes[key] = String(value);
    }
  }

  const childEntries = (entry[tagName] as XmlAstEntry[] | undefined) ?? [];
  const childrenIds: string[] = [];
  let textContent: string | undefined;

  for (const childEntry of childEntries) {
    const childTag = Object.keys(childEntry).find((key) => key !== ":@");
    if (!childTag) continue;

    if (childTag === "#text") {
      // Scope limitation (documented, not a bug): mixed text + element
      // content (e.g. `<text>Hello <tspan>World</tspan></text>`) only
      // keeps the plain-text fragments concatenated; full mixed-content
      // modeling is deferred until a feature actually needs it.
      const text = String((childEntry as Record<string, unknown>)["#text"]).trim();
      if (text) textContent = textContent ? `${textContent} ${text}` : text;
      continue;
    }

    if (childTag.startsWith("#")) continue; // comments, CDATA, processing instructions — skipped

    const childId = buildNode(childEntry, childTag, id, nodes);
    childrenIds.push(childId);
  }

  nodes[id] = {
    id,
    type: tagName,
    attributes,
    childrenIds,
    parentId,
    ...(textContent !== undefined ? { textContent } : {}),
  };

  return id;
}
