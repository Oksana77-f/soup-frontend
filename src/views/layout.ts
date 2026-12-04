import type { Company, Project, Site } from '../data';
import { dataText, h } from '../dom';
import { projectHref } from '../router';
import { themeSwitch } from '../theme';
import { safeHref } from '../url';
import { wordmark } from '../wordmark';
import { dataLink } from './parts';

/** With more projects the footer links to the whole list instead. */
const MAX_PROJECTS_IN_FOOTER = 6;

export function pageHeader(company: Company, isHome: boolean): HTMLElement {
  const github = company.links.find((link) => link.kind === 'github' && link.href);
  const name = h('a', { class: 'company-name', href: '#/top', dir: 'auto' }, company.name);
  return h(
    'header',
    { class: 'page-header', id: '/top' },
    isHome ? h('h1', {}, name) : name,
    h(
      'nav',
      { 'aria-label': 'Main' },
      h('a', { href: '#/projects' }, 'Projects'),
      company.about && h('a', { class: 'wide-only', href: '#/about' }, 'About'),
      h('a', { href: '#/contact' }, 'Contact'),
      github?.href && h('a', { class: 'wide-only', href: github.href, rel: 'noopener' }, 'GitHub'),
      themeSwitch(),
    ),
  );
}

export function pageFooter({ company, projects }: Site): HTMLElement {
  const email = company.email && { kind: null, label: company.email, href: safeHref(`mailto:${company.email}`) };
  return h(
    'footer',
    { class: 'page-footer', id: '/contact' },
    h(
      'div',
      // The logo alone is only a picture. The real name is in the header.
      { class: 'footer-company', 'aria-hidden': company.tagline ? undefined : 'true' },
      wordmark(company.name),
      dataText('p', company.tagline),
    ),
    h('div', { class: 'footer-projects' }, ...projectColumns(projects)),
    h(
      'div',
      { class: 'footer-contact' },
      email ? dataLink(email) : null,
      linkList(company.links.map((link) => dataLink(link))),
    ),
  );
}

/** The links of every project under its name. */
function projectColumns(projects: Project[]): HTMLElement[] {
  if (projects.length > MAX_PROJECTS_IN_FOOTER) {
    return [h('a', { href: '#/projects' }, `All ${projects.length} projects`)];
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

function linkList(links: (HTMLElement | null)[]): HTMLElement | null {
  return links.length > 0 ? h('ul', {}, ...links.map((link) => h('li', {}, link))) : null;
}
