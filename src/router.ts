export type Route = { view: 'home'; section: string | null } | { view: 'project'; id: string };

/** "#/projects/<id>" is a project, "#/<section>" is a place on the home page. */
export function parseRoute(hash: string): Route {
  const [first, second] = hash.replace(/^#?\/?/, '').split(/[/?]/);
  if (first === 'projects' && second) return { view: 'project', id: decode(second) };
  return { view: 'home', section: first || null };
}

export function projectHref(id: string): string {
  return `#/projects/${encodeURIComponent(id)}`;
}

/** The place of a project in the list on the home page. */
export function cardSection(id: string): string {
  return `card-${id}`;
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
