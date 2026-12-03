import type { Highlight, Link } from '../data';
import { dataText, h } from '../dom';

/** Plain words for the kinds of links. */
const LINK_KINDS = new Map([
  ['site', 'Website'],
  ['docs', 'Documentation'],
  ['github', 'Source code'],
  ['download', 'Download'],
  ['paper', 'Scientific article'],
  ['video', 'Video'],
  ['community', 'Community'],
  ['social', 'Social network'],
]);

/** Null for a kind we do not know. */
export function linkKind(link: Link): string | null {
  return LINK_KINDS.get(link.kind ?? '') ?? null;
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
