import type { Link, Project } from '../data';
import { h } from '../dom';
import { projectHref } from '../router';
import { LINK_GROUPS, dataLink, linkGroup } from './parts';

/** The rest of a longer list opens with a click. */
const MAX_VISIBLE = 6;

interface Entry {
  project: Project;
  link: Link;
}

/** The links of all projects, sorted by what they lead to. */
export function linkDirectory(projects: Project[]): HTMLElement | null {
  const entries = projects.flatMap((project) =>
    project.links.filter((link) => link.href).map((link): Entry => ({ project, link })),
  );
  if (entries.length === 0) return null;

  const groups = LINK_GROUPS.map((name) => group(name, entries.filter(({ link }) => linkGroup(link) === name)));
  return h(
    'section',
    { class: 'links', id: '/links', 'aria-labelledby': 'links-title' },
    h('h2', { id: 'links-title' }, 'All links in one place'),
    h('div', { class: 'link-groups' }, ...groups),
  );
}

function group(name: string, entries: Entry[]): HTMLElement | null {
  if (entries.length === 0) return null;
  const rest = entries.slice(MAX_VISIBLE);
  return h(
    'section',
    {},
    h('h3', {}, name),
    list(entries.slice(0, MAX_VISIBLE)),
    rest.length > 0 && h('details', {}, h('summary', {}, `${rest.length} more`), list(rest)),
  );
}

function list(entries: Entry[]): HTMLElement {
  return h(
    'ul',
    {},
    ...entries.map(({ project, link }) =>
      h(
        'li',
        {},
        dataLink(link),
        h('a', { class: 'link-project', href: projectHref(project.id), dir: 'auto' }, project.name),
      ),
    ),
  );
}
