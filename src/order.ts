import type { Project } from './data';
import { STATUS_KEYS, statusKey } from './status';

/** Usable projects first, then featured ones, then the most recently updated. */
export function sortProjects(projects: Project[]): Project[] {
  const order = (project: Project) => STATUS_KEYS.indexOf(statusKey(project.status));
  return projects.toSorted(
    (a, b) =>
      order(a) - order(b) ||
      Number(b.featured) - Number(a.featured) ||
      (b.updated ?? '').localeCompare(a.updated ?? '') ||
      a.name.localeCompare(b.name),
  );
}
