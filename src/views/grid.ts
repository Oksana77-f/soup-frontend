import type { Project } from '../data';

/**
 * Widths of the cards in columns. Featured projects take two columns, and the
 * last card of a row grows when the next one does not fit, so no row has a gap.
 */
export function cardSpans(projects: Project[], columns: number): number[] {
  const spans: number[] = [];
  let free = columns;
  for (const project of projects) {
    const wanted = project.featured ? Math.min(2, columns) : 1;
    if (wanted > free) {
      spans[spans.length - 1]! += free;
      free = columns;
    }
    spans.push(wanted);
    free = free === wanted ? columns : free - wanted;
  }
  if (free < columns) spans[spans.length - 1]! += free;
  return spans;
}
