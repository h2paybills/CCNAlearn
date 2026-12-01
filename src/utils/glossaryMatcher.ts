import type { GlossaryEntry } from '../types/ccna';

export interface GlossaryTextSegment {
  text: string;
  entry?: GlossaryEntry;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isWordChar(ch: string | undefined): boolean {
  if (!ch) return false;
  return /[\p{L}\p{N}_]/u.test(ch);
}

export interface CompiledGlossaryIndex {
  lookup: Map<string, GlossaryEntry>;
  regex: RegExp | null;
}

const indexCache = new WeakMap<GlossaryEntry[], CompiledGlossaryIndex>();

export function buildGlossaryIndex(entries: GlossaryEntry[]): CompiledGlossaryIndex {
  const cached = indexCache.get(entries);
  if (cached) return cached;

  const lookup = new Map<string, GlossaryEntry>();
  const forms: string[] = [];

  for (const entry of entries) {
    const candidates = [entry.termino, ...entry.sinonimos];
    for (const raw of candidates) {
      const cleaned = raw.trim();
      if (cleaned.length < 2) continue;
      const key = cleaned.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, entry);
        forms.push(cleaned);
      }
    }
  }

  // Longest-match-first prevents "API" or "Switch" from shadowing "API REST" or "Switch L3"
  forms.sort((a, b) => b.length - a.length);

  const regex =
    forms.length > 0 ? new RegExp(forms.map(escapeRegex).join('|'), 'gi') : null;

  const compiled = { lookup, regex };
  indexCache.set(entries, compiled);
  return compiled;
}

/**
 * Splits a text block into plain text and glossary-matched spans.
 * Only highlights the first occurrence of each canonical term per block (max 6 highlights)
 * so educational prose stays airy and readable without visual clutter.
 */
export function tokenizeWithGlossary(
  text: string,
  entries: GlossaryEntry[],
  maxHighlights = 6
): GlossaryTextSegment[] {
  if (!text || entries.length === 0) {
    return [{ text }];
  }

  const { lookup, regex } = buildGlossaryIndex(entries);
  if (!regex) return [{ text }];

  regex.lastIndex = 0;
  const segments: GlossaryTextSegment[] = [];
  const seenCanonical = new Set<string>();
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (seenCanonical.size >= maxHighlights) break;

    const matchedText = match[0];
    const start = match.index;
    const end = start + matchedText.length;

    // Strict Unicode word-boundary check (prevents "NAT" matching inside "nativa" or "AP" inside "capa")
    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if (isWordChar(prevChar) || isWordChar(nextChar)) {
      continue;
    }

    const entry = lookup.get(matchedText.toLowerCase());
    if (!entry) continue;

    // For short 2-letter acronyms (e.g. "AP", "RF", "AD", "DR", "IP"), require uppercase match
    if (matchedText.length <= 2 && matchedText !== matchedText.toUpperCase()) {
      continue;
    }

    const canonicalKey = entry.termino.toLowerCase();
    if (seenCanonical.has(canonicalKey)) {
      continue;
    }

    seenCanonical.add(canonicalKey);
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start) });
    }
    segments.push({ text: matchedText, entry });
    cursor = end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ text }];
}

export function formatGlossarySummary(entry: GlossaryEntry): string {
  const def = entry.definicion.trim().replace(/\.$/, '');
  const uso = entry.uso.trim().replace(/\.$/, '');
  return `${entry.termino}: ${def} y se usa para ${uso}.`;
}
