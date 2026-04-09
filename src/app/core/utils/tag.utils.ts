export function normalizeTagPath(value: string): string {
  return value
    .trim()
    .replace(/^#+/, '')
    .split('/')
    .map((segment) =>
      segment
        .trim()
        .replace(/^#+/, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^[-/]+|[-/]+$/g, '')
        .toLowerCase()
    )
    .filter(Boolean)
    .join('/');
}

export function normalizeTagPaths(values: readonly string[] | null | undefined): string[] {
  if (!values) return [];

  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const value of values) {
    const tag = normalizeTagPath(value);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    normalized.push(tag);
  }

  return normalized;
}

export function formatTagLabel(tag: string): string {
  return `#${tag}`;
}

export function getTagPrefixes(tag: string): string[] {
  const parts = normalizeTagPath(tag).split('/').filter(Boolean);
  return parts.map((_, index) => parts.slice(0, index + 1).join('/'));
}

export function tagMatchesSelection(tag: string, selectedTag: string): boolean {
  return tag === selectedTag || tag.startsWith(`${selectedTag}/`);
}
