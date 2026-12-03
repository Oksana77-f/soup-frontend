import type { Highlight, Link } from '../data';
import { dataText, h } from '../dom';

/** Plain words for the kinds of links: for one link, and for a list of them. */
const LINK_KINDS = new Map([
  ['site', ['Website', 'Websites']],
  ['docs', ['Documentation', 'Documentation']],
  ['github', ['Source code', 'Source code']],
  ['download', ['Download', 'Downloads']],
  ['paper', ['Scientific article', 'Scientific articles']],
  ['video', ['Video', 'Videos']],
  ['community', ['Community', 'Communities']],
  ['social', ['Social network', 'Social networks']],
] as const);

type LinkKind = Parameters<typeof LINK_KINDS.get>[0];

export const LINK_GROUPS = [...[...LINK_KINDS.values()].map(([, list]) => list), 'Other links'];

/** Null for a kind we do not know. */
export function linkKind(link: Link): string | null {
  return LINK_KINDS.get(link.kind as LinkKind)?.[0] ?? null;
}

export function linkGroup(link: Link): string {
  return LINK_KINDS.get(link.kind as LinkKind)?.[1] ?? 'Other links';
}

/** A link from the data. Without a safe address it stays plain text. */
export function dataLink(link: Link, className?: string): HTMLElement | null {
  return link.href
    ? h('a', { class: className, href: link.href, rel: 'noopener', dir: 'auto' }, link.label)
    : dataText('span', link.label);
}

export function highlightList(highlights: Highlight[]): HTMLElement | null {
  if (highlights.length === 0) return null;
  return h(
    'ul',
    { class: 'highlights' },
    ...highlights.map((item) => h('li', {}, dataText('b', item.value), dataText('span', item.label))),
  );
}
