/**
 * Shared template utilities for NotoX.
 * Used by both the Admin import form and the live Notion editor.
 */

// ─── Markdown → BlockNote Parser ──────────────────────────────────────────────
export function parseMarkdownToBlockNote(md: string): string {
  const lines = md.split("\n");
  const blocks: any[] = [];
  let i = 0;

  const parseInline = (text: string): any[] => {
    const runs: any[] = [];
    const regex = /(\*\*(.+?)\*\*|__(.+?)__|(\*(.+?)\*)|_(.+?)_|`(.+?)`)/g;
    let last = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (m.index > last) runs.push({ type: "text", text: text.slice(last, m.index), styles: {} });
      if (m[2] || m[3]) runs.push({ type: "text", text: m[2] ?? m[3], styles: { bold: true } });
      else if (m[5] || m[6]) runs.push({ type: "text", text: m[5] ?? m[6], styles: { italic: true } });
      else if (m[7]) runs.push({ type: "text", text: m[7], styles: { code: true } });
      last = m.index + m[0].length;
    }
    if (last < text.length) runs.push({ type: "text", text: text.slice(last), styles: {} });
    return runs.length > 0 ? runs : [{ type: "text", text, styles: {} }];
  };

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({ type: "codeBlock", props: { language: lang || "javascript" }, content: [{ type: "text", text: codeLines.join("\n"), styles: {} }] });
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      blocks.push({ type: "heading", props: { level: headingMatch[1].length, textColor: "default", backgroundColor: "default", textAlignment: "left" }, content: parseInline(headingMatch[2]) });
      i++; continue;
    }

    const checkMatch = line.match(/^-\s+\[(x| )\]\s+(.*)/i);
    if (checkMatch) {
      blocks.push({ type: "checkListItem", props: { checked: checkMatch[1].toLowerCase() === "x" }, content: parseInline(checkMatch[2]) });
      i++; continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.*)/);
    if (bulletMatch) {
      blocks.push({ type: "bulletListItem", props: {}, content: parseInline(bulletMatch[1]) });
      i++; continue;
    }

    const numMatch = line.match(/^\d+\.\s+(.*)/);
    if (numMatch) {
      blocks.push({ type: "numberedListItem", props: {}, content: parseInline(numMatch[1]) });
      i++; continue;
    }

    if (line.trim() === "") { i++; continue; }

    blocks.push({ type: "paragraph", props: {}, content: parseInline(line) });
    i++;
  }

  return JSON.stringify(blocks);
}
