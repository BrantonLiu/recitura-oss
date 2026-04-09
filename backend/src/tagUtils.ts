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
