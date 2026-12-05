type Child = Node | string | null | undefined | false;
type Attributes = Record<string, string | boolean | undefined>;

/**
 * Creates an element. Strings always become text nodes, so data can never turn
 * into markup. The project does not use innerHTML anywhere.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Attributes = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  setAttributes(element, attributes);
  element.append(...children.filter(isPresent));
  return element;
}

/** The same as h(), but without any content there is no element at all. */
export function group<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Attributes,
  ...children: Child[]
): HTMLElementTagNameMap[K] | null {
  return children.some(isPresent) ? h(tag, attributes, ...children) : null;
}

/** Creates an inline SVG picture made of paths. */
export function svg(viewBox: string, attributes: Attributes, ...paths: Attributes[]): SVGSVGElement {
  const namespace = 'http://www.w3.org/2000/svg';
  const picture = document.createElementNS(namespace, 'svg');
  setAttributes(picture, { viewBox, 'aria-hidden': 'true', ...attributes });
  for (const path of paths) {
    const element = document.createElementNS(namespace, 'path');
    setAttributes(element, path);
    picture.append(element);
  }
  return picture;
}

/**
 * Text from site.json. dir="auto" lets right-to-left scripts read correctly.
 * Returns null without a value, so a missing field leaves no empty element.
 */
export function dataText<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  value: string | null,
  className?: string,
): HTMLElementTagNameMap[K] | null {
  return value === null ? null : h(tag, { class: className, dir: 'auto' }, value);
}

/** One paragraph for every block of text separated by an empty line. */
export function dataParagraphs(value: string | null): HTMLElement[] {
  return splitParagraphs(value).map((paragraph) => h('p', { dir: 'auto' }, paragraph));
}

export function splitParagraphs(value: string | null): string[] {
  return (value ?? '')
    .split(/\r?\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** Long headings get a smaller size. The sizes are in base.css. */
export function headingSize(value: string): 'short' | 'medium' | 'long' {
  if (value.length <= 28) return 'short';
  return value.length <= 90 ? 'medium' : 'long';
}

function setAttributes(element: Element, attributes: Attributes): void {
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) continue;
    element.setAttribute(name, value === true ? '' : value);
  }
}

function isPresent(child: Child): child is Node | string {
  return child !== null && child !== undefined && child !== false;
}
