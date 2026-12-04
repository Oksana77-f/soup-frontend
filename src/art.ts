import type { Project } from './data';
import { h, svg } from './dom';
import { statusKey, type StatusKey } from './status';
import { imageSource } from './url';

const POINTS = 30;

/** How many of the rings are drawn: the more finished the project, the more. */
const RINGS: Record<StatusKey, number> = { released: 13, beta: 8, in_development: 4, other: 6, archived: 2 };

/**
 * A drawing of ripples for a project. The same id always gives the same drawing,
 * so projects without a picture can still be told apart.
 */
export function projectArt(project: Project): HTMLElement {
  return withPicture(project, ripples(project.id, RINGS[statusKey(project.status)]), { logos: false });
}

/** The ornament of the home page, for the page of a project. */
export function ornamentArt(project: Project): HTMLElement {
  return withPicture(project, svg('0 0 1 1', { class: 'ornament' }), { logos: true });
}

/** Puts the picture of the project, if there is one, on the drawing. */
function withPicture(project: Project, drawing: SVGSVGElement, { logos }: { logos: boolean }): HTMLElement {
  const art = h('div', { class: 'art', 'data-status': statusKey(project.status) }, drawing);
  const source = imageSource(project.image);
  if (source?.type !== 'local') return art;

  const picture = h('img', { src: source.src, alt: `${project.name}: picture`, hidden: true });
  picture.addEventListener('load', () => {
    // Square pictures are logos and stay small. Screenshots fill the space.
    const isLogo = picture.naturalWidth < picture.naturalHeight * 1.25;
    if (isLogo && !logos) return picture.remove();
    picture.className = isLogo ? 'art-logo' : 'art-screenshot';
    picture.hidden = false;
  });
  picture.addEventListener('error', () => picture.remove());
  art.append(picture);
  return art;
}

function ripples(seed: string, count: number): SVGSVGElement {
  // A few rings are wide, so that they still fill the space.
  const ringWidth = Math.max(12.8, 75 / count);
  // The middle of a finished project is the brightest.
  const brightness = 0.55 + (0.45 * count) / RINGS.released;
  const random = randomNumbers(seed);
  const waves = [2, 3, 5].map((frequency) => ({
    frequency,
    height: (0.05 + random() * 0.11) / Math.sqrt(frequency),
    start: random() * Math.PI * 2,
    twist: (random() - 0.5) * 0.5,
  }));

  const rings = Array.from({ length: count }, (_, ring) => {
    const points = Array.from({ length: POINTS }, (_, index): [number, number] => {
      const angle = (index / POINTS) * Math.PI * 2;
      const wobble = waves.reduce(
        (sum, wave) => sum + wave.height * Math.sin(wave.frequency * angle + wave.start + wave.twist * ring),
        1,
      );
      const radius = (ring + 1) * ringWidth * wobble;
      return [Math.cos(angle) * radius, Math.sin(angle) * radius];
    });
    return { d: smoothLoop(points), style: `--depth: ${(((count - ring) / count) * brightness).toFixed(2)}` };
  });
  // All close to the orange of the first screen.
  const style = `--hue: ${Math.round(34 + random() * 16)}`;
  return svg('-100 -100 200 200', { class: 'ripples', preserveAspectRatio: 'xMidYMid slice', style }, ...rings.reverse());
}

/** A closed curve that passes between the points without corners. */
function smoothLoop(points: [number, number][]): string {
  const middle = (index: number): string => {
    const [x1, y1] = points[index % POINTS]!;
    const [x2, y2] = points[(index + 1) % POINTS]!;
    return `${((x1 + x2) / 2).toFixed(1)} ${((y1 + y2) / 2).toFixed(1)}`;
  };
  const curves = points.map((_, index) => {
    const [x, y] = points[(index + 1) % POINTS]!;
    return `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle(index + 1)}`;
  });
  return `M${middle(0)}${curves.join('')}Z`;
}

/** Repeatable random numbers from 0 to 1 for a text. */
function randomNumbers(seed: string): () => number {
  let state = 7;
  for (const character of seed) state = (Math.imul(state, 31) + character.codePointAt(0)!) | 0;
  return () => {
    state = (Math.imul(state ^ (state >>> 15), 1597334677) + 1831565813) | 0;
    return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
  };
}
