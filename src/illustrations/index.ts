import { ILLU, ILLU_META, CATEGORY_ILLUSTRATION, matchIllustration, parts } from './draw';

/** Optional raster overrides: src/illustrations/png/<key>.png|webp replaces the SVG. */
const overrides = import.meta.glob('./png/*.{png,webp,jpg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const OVERRIDE: Record<string, string> = {};
for (const [path, url] of Object.entries(overrides)) {
  const key = path.split('/').pop()!.replace(/\.(png|webp|jpg)$/, '');
  OVERRIDE[key] = url;
}

/** Markup for an illustration key: either an inline SVG or an <img> override. */
export function illustrationHTML(key: string, alt = ''): string {
  if (OVERRIDE[key]) return `<img src="${OVERRIDE[key]}" alt="${alt.replace(/"/g, '&quot;')}" loading="lazy" />`;
  return ILLU[key] ?? ILLU.swieca;
}

export function illustrationKeyFor(d: { name: string; category: string; illustration?: string | null }): string {
  if (d.illustration && (ILLU[d.illustration] || OVERRIDE[d.illustration])) return d.illustration;
  return matchIllustration(d.name, d.category);
}

export { ILLU_META, CATEGORY_ILLUSTRATION, matchIllustration, parts };
