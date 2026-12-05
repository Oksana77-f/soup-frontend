import { h } from '../dom';

/** Latin, Cyrillic and Greek. */
const ROUND_LETTER = /[oоο]/i;
/** A longer name takes several lines, if it has spaces. */
const MAX_LINE_LENGTH = 12;
/** In em. The letters of a wider name would be too small for a picture. */
const MAX_WIDTH = 14;
/** A longer name would push the slogan off the first screen. */
const MAX_LINES = 3;
/** Room for the ring at the end of a name, in em. Its size is in wordmark.css. */
const RING_DOT_SPACE = 0.52;

const FONT_SIZE = 100;
const FONT = `800 ${FONT_SIZE}px Onest, system-ui, sans-serif`;

/**
 * The company name as a picture, with two copies behind it. A ring of layers
 * covers the first "o". A name without it ends with the ring, like a dot.
 * CSS writes the letters, so text can lie on them. The real name is in the header.
 */
export function wordmark(name: string): HTMLElement {
  const place = name.search(ROUND_LETTER);
  const hasRound = place >= 0;
  const letters = hasRound ? ringLetter(name, place) : [drawn(name), h('span', { class: 'ring-dot' })];
  const title = h('p', { class: 'wordmark-name', 'data-copy': name }, ...letters);

  const lines = splitLines(name);
  const box = h('div', { class: 'wordmark', 'aria-hidden': 'true', style: `--lines: ${lines.length}` }, title);
  const fit = () => {
    const width = widthInEm(lines) + (hasRound ? 0 : RING_DOT_SPACE);
    box.style.setProperty('--width', String(width));
    box.hidden = width > MAX_WIDTH || lines.length > MAX_LINES;
  };
  fit();
  // Until the font is ready, the browser measures another one.
  void document.fonts.load(FONT, name).then(fit);
  return box;
}

function ringLetter(name: string, place: number): HTMLElement[] {
  const letter = name[place]!;
  const className = letter === letter.toLowerCase() ? 'ring' : 'ring ring-capital';
  return [drawn(name.slice(0, place)), drawn(letter, className), drawn(name.slice(place + 1))];
}

function drawn(text: string, className?: string): HTMLElement {
  return h('span', { class: className, 'data-text': text });
}

/** Lets CSS move the copies and the ring with the pointer, from -1 to 1. */
export function followPointer(area: HTMLElement): void {
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  area.addEventListener('pointermove', (event) => {
    if (lessMotion.matches) return;
    const { left, top, width, height } = area.getBoundingClientRect();
    area.style.setProperty('--pointer-x', (((event.clientX - left) / width) * 2 - 1).toFixed(3));
    area.style.setProperty('--pointer-y', (((event.clientY - top) / height) * 2 - 1).toFixed(3));
  });
}

function splitLines(name: string): string[] {
  const lines: string[] = [];
  for (const word of name.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + word.length < MAX_LINE_LENGTH) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** The width of the longest line. */
function widthInEm(lines: string[]): number {
  const context = h('canvas').getContext('2d');
  if (!context) return Math.max(...lines.map((line) => line.length * 0.62));
  context.font = FONT;
  return Math.max(0.5, ...lines.map((line) => context.measureText(line).width / FONT_SIZE));
}
