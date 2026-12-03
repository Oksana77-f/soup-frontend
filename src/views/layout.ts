import type { Company, Project, Site } from '../data';
import { h } from '../dom';
import { projectHref } from '../router';
import { themeSwitch } from '../theme';
import { safeHref } from '../url';
import { followPointer, wordmark } from '../wordmark';
import { dataLink } from './parts';

/** With more projects the footer links to the whole list instead. */
const MAX_PROJECTS_IN_FOOTER = 6;

export function pageHeader(company: Company, isHome: boolean): HTMLElement {
  const name = h('a', { class: 'company-name', href: '#/top', dir: 'auto' }, company.name);
  return h(
    'header',
    { class: 'page-header', id: '/top' },
    isHome ? h('h1', {}, name) : name,
    h(
      'nav',
      { 'aria-label': 'Main' },
      h('a', { href: '#/projects' }, 'Projects'),
      h('a', { href: '#/contact' }, 'Contact'),
      themeSwitch(),
    ),
  );
}

/** The first screen turned inside out: an orange name on a dark page. */
export function pageFooter({ company, projects }: Site): HTMLElement {
  const email = company.email && { kind: null, label: company.email, href: safeHref(`mailto:${company.email}`) };
  const footer = h(
    'footer',
    { class: 'page-footer', id: '/contact' },
    h(
      'div',
      { class: 'footer-columns' },
      ...projectColumns(projects),
      column('Contact', [email, ...company.links].map((link) => (link ? dataLink(link) : null))),
    ),
    wordmark(company.name),
  );
  followPointer(footer);
  return footer;
}

/** The links of every project under its name. */
function projectColumns(projects: Project[]): (HTMLElement | null)[] {
  if (projects.length > MAX_PROJECTS_IN_FOOTER) {
    return [column('Projects', [h('a', { href: '#/projects' }, `All ${projects.length} projects`)])];
  }
  return projects.map((project) =>
    h(
      'section',
      {},
      h('h2', {}, h('a', { href: projectHref(project.id), dir: 'auto' }, project.name)),
      linkList(project.links.filter((link) => link.href).map((link) => dataLink(link))),
    ),
  );
}

function column(title: string, links: (HTMLElement | null)[]): HTMLElement | null {
  const list = linkList(links);
  return list && h('section', {}, h('h2', {}, title), list);
}

function linkList(links: (HTMLElement | null)[]): HTMLElement | null {
  const present = links.filter((link) => link !== null);
  return present.length > 0 ? h('ul', {}, ...present.map((link) => h('li', {}, link))) : null;
}
