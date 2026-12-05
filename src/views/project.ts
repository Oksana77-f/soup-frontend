import { ornamentArt } from '../art';
import type { Link, Project } from '../data';
import { dataParagraphs, dataText, group, h, headingSize } from '../dom';
import { cardSection, projectHref } from '../router';
import { statusBadge, statusText } from '../status';
import { imageSource } from '../url';
import { dataLink, highlightList, linkKind } from './parts';

const MAX_LENGTH_WITH_COPIES = 16;

export function projectView(project: Project): HTMLElement {
  const mainLink = project.links.find((link) => link.href);
  return h(
    'main',
    { class: 'project' },
    h(
      'header',
      { class: 'project-header' },
      h('a', { class: 'back', href: `#/${cardSection(project.id)}` }, '← All projects'),
      statusBadge(project.status),
      projectName(project.name),
      dataText('p', project.tagline, 'project-tagline'),
      dataText('p', project.summary, 'project-summary'),
      group('div', { class: 'actions' }, mainLink && dataLink(mainLink, 'button'), install(project.install)),
    ),
    ornamentArt(project),
    h(
      'div',
      { class: 'project-content' },
      facts(project),
      highlightList(project.highlights),
      features(project),
      group(
        'div',
        { class: 'side-by-side' },
        section('In more detail', dataParagraphs(project.description)),
        links(project.links),
      ),
    ),
  );
}

/** A short name has two copies behind it, like the company name on the home page. */
function projectName(name: string): HTMLElement {
  const copies = name.length <= MAX_LENGTH_WITH_COPIES && { 'data-copy': name, style: `--length: ${name.length}` };
  return h('h1', { tabindex: '-1', dir: 'auto', 'data-size': headingSize(name), ...copies }, name);
}

export function missingProjectView(): HTMLElement {
  return h(
    'main',
    { class: 'project' },
    h(
      'header',
      { class: 'project-header' },
      h('h1', { tabindex: '-1' }, 'There is no project at this address'),
      h('a', { class: 'button', href: '#/projects' }, 'See all projects'),
    ),
  );
}

function install(command: string | null): HTMLElement | null {
  if (command === null) return null;
  const code = h('code', {}, command);
  // aria-live: a screen reader also says "Copied".
  const button = h('button', { type: 'button', 'aria-live': 'polite' }, 'Copy');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(command);
      button.textContent = 'Copied';
      setTimeout(() => (button.textContent = 'Copy'), 2000);
    } catch {
      getSelection()?.selectAllChildren(code); // Ready for Ctrl+C.
    }
  });
  return h('div', { class: 'install' }, code, button);
}

function features(project: Project): HTMLElement | null {
  const items = project.features.map((feature) =>
    h('li', {}, dataText('h3', feature.title), dataText('p', feature.text)),
  );
  return items.length > 0 ? section('What it can do', [h('ul', { class: 'features' }, ...items)]) : null;
}

function facts(project: Project): HTMLElement {
  const related = (projects: Project[]) =>
    projects.map((other) => h('a', { href: projectHref(other.id), dir: 'auto' }, other.name));
  return h(
    'dl',
    { class: 'facts' },
    ...fact(
      'Can I use it today?',
      [dataText('span', statusText(project.status, 'answer')), dataText('span', project.statusNote)],
      'fact-status',
    ),
    ...fact('Who it is for', [dataText('span', project.audience)], 'fact-audience'),
    ...fact('Part of', related(project.parent ? [project.parent] : [])),
    ...fact('Includes', related(project.children)),
    ...fact('Category', [dataText('span', project.category)]),
    ...fact('Tags', project.tags.map((tag) => dataText('span', tag))),
    ...fact('License', [dataText('span', project.license)]),
    ...fact('Last update', [dataText('span', project.updated)]),
    ...fact('Picture', [remoteImage(project.image)]),
  );
}

function fact(name: string, values: (HTMLElement | null)[], className?: string): HTMLElement[] {
  const present = values.filter((value) => value !== null);
  return present.length > 0 ? [h('div', { class: className }, h('dt', {}, name), h('dd', {}, ...present))] : [];
}

function remoteImage(image: string | null): HTMLElement | null {
  const source = imageSource(image);
  return source?.type === 'remote'
    ? h('a', { href: source.href, rel: 'noopener' }, `See it on ${source.host}`)
    : null;
}

function links(items: Link[]): HTMLElement | null {
  if (items.length === 0) return null;
  const list = h(
    'ul',
    { class: 'project-links' },
    ...items.map((link) => {
      const kind = linkKind(link);
      return h('li', {}, dataLink(link), link.href && kind && kind !== link.label && h('span', {}, kind));
    }),
  );
  return section('Links', [list]);
}

function section(title: string, content: HTMLElement[]): HTMLElement | null {
  return content.length > 0 ? h('section', { class: 'block' }, h('h2', {}, title), h('div', {}, ...content)) : null;
}
