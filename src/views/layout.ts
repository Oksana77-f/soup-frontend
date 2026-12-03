import type { Company, Project, Site } from '../data';
import { h } from '../dom';
import { projectHref } from '../router';
import { themeSwitch } from '../theme';
import { safeHref } from '../url';
import { followPointer, wordmark } from '../wordmark';
import { dataLink } from './parts';

/** With more projects the footer links to the whole list instead. */
const MAX_PROJECTS_IN_FOOTER = 8;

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
      column('Projects', projectLinks(projects)),
      column('Contact', email ? [dataLink(email)] : []),
      column('Find us', company.links.map((link) => dataLink(link))),
    ),
    wordmark(company.name),
  );
  followPointer(footer);
  return footer;
}

function projectLinks(projects: Project[]): HTMLElement[] {
  return projects.length <= MAX_PROJECTS_IN_FOOTER
    ? projects.map((project) => h('a', { href: projectHref(project.id), dir: 'auto' }, project.name))
    : [h('a', { href: '#/projects' }, `All ${projects.length} projects`)];
}

function column(title: string, links: (HTMLElement | null)[]): HTMLElement | null {
  if (links.length === 0) return null;
  return h('section', {}, h('h2', {}, title), h('ul', {}, ...links.map((link) => h('li', {}, link))));
}
