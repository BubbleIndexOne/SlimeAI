// src/features/chat/utils/markdownParser.utils.ts
// Pure Markdown block & inline tokenizer for React Native message rendering.

export type InlineSpan =
  | { type: 'text'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string }
  | { type: 'code'; value: string }
  | { type: 'link'; label: string; url: string };

export type MarkdownBlock =
  | { type: 'heading'; level: number; spans: InlineSpan[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'blockquote'; spans: InlineSpan[] }
  | { type: 'list'; ordered: boolean; items: Array<{ marker: string; spans: InlineSpan[] }> }
  | { type: 'table'; headers: InlineSpan[][]; rows: InlineSpan[][][] }
  | { type: 'hr' }
  | { type: 'paragraph'; spans: InlineSpan[] };

const INLINE_PATTERN = /(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|\[[^\]\n]+\]\((https?:\/\/[^\s)]+)\))/g;

export function parseInlineSpans(input: string): InlineSpan[] {
  if (!input) return [];
  const spans: InlineSpan[] = [];
  let cursor = 0;

  for (const match of input.matchAll(INLINE_PATTERN)) {
    const idx = match.index ?? 0;
    if (idx > cursor) {
      spans.push({ type: 'text', value: input.slice(cursor, idx) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      spans.push({ type: 'code', value: token.slice(1, -1) });
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      spans.push({ type: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      spans.push({ type: 'italic', value: token.slice(1, -1) });
    } else if (token.startsWith('[')) {
      const sep = token.indexOf('](');
      const label = token.slice(1, sep);
      const url = token.slice(sep + 2, -1);
      spans.push({ type: 'link', label, url });
    }
    cursor = idx + token.length;
  }

  if (cursor < input.length) {
    spans.push({ type: 'text', value: input.slice(cursor) });
  }
  return spans;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(trimmed) || /^\|?\s*:?-+:?\s*\|?$/.test(trimmed);
}

function isBlockStarter(line: string): boolean {
  const t = line.trim();
  return (
    t.startsWith('```') ||
    /^#{1,4}\s+/.test(t) ||
    t.startsWith('>') ||
    /^(-{3,}|\*{3,}|_{3,})$/.test(t) ||
    /^[-*]\s+/.test(t) ||
    /^\d+\.\s+/.test(t)
  );
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        spans: parseInlineSpans(headingMatch[2]),
      });
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', spans: parseInlineSpans(quoteLines.join(' ')) });
      continue;
    }

    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed).map(parseInlineSpans);
      i += 2;
      const rows: InlineSpan[][][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim().length > 0) {
        rows.push(splitTableRow(lines[i]).map(parseInlineSpans));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    const isBullet = /^[-*]\s+/.test(trimmed);
    const isOrdered = /^\d+\.\s+/.test(trimmed);
    if (isBullet || isOrdered) {
      const items: Array<{ marker: string; spans: InlineSpan[] }> = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const bulletMatch = cur.match(/^[-*]\s+(.+)$/);
        const orderedMatch = cur.match(/^(\d+\.)\s+(.+)$/);
        if (isBullet && bulletMatch) {
          items.push({ marker: '•', spans: parseInlineSpans(bulletMatch[1]) });
          i += 1;
        } else if (isOrdered && orderedMatch) {
          items.push({ marker: orderedMatch[1], spans: parseInlineSpans(orderedMatch[2]) });
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'list', ordered: isOrdered, items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length && lines[i].trim().length > 0 && !isBlockStarter(lines[i])) {
      if (lines[i].includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        break;
      }
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: 'paragraph', spans: parseInlineSpans(paraLines.join('\n')) });
  }

  return blocks;
}
