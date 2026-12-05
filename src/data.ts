import { safeHref } from './url';

export interface Link {
  kind: string | null;
  label: string;
  /** null when the address is missing or unsafe: the label is then plain text. */
  href: string | null;
}

export interface Highlight {
  value: string | null;
  label: string | null;
}

export interface Feature {
  title: string | null;
  text: string | null;
}

export interface Project {
  id: string;
  name: string;
  status: string;
  statusNote: string | null;
  tagline: string | null;
  summary: string | null;
  description: string | null;
  audience: string | null;
  category: string | null;
  tags: string[];
  license: string | null;
  install: string | null;
  links: Link[];
  highlights: Highlight[];
  features: Feature[];
  image: string | null;
  parent: Project | null;
  children: Project[];
  featured: boolean;
  updated: string | null;
}

export interface Company {
  name: string;
  tagline: string | null;
  about: string | null;
  email: string | null;
  links: Link[];
}

export interface Site {
  company: Company;
  projects: Project[];
}

export async function loadSite(): Promise<Site> {
  const response = await fetch('./site.json');
  if (!response.ok) throw new Error(`site.json: HTTP ${response.status}`);
  return readSite(await response.json());
}

/**
 * Turns raw JSON into the types above. After this step a missing field, null,
 * an empty string and an empty list all look the same: null or [].
 */
export function readSite(raw: unknown): Site {
  const root = record(raw);
  if (!Array.isArray(root.projects) && !root.company) throw new Error('site.json has no company and no projects');
  const company = record(root.company);
  // A project without an id has no address. A repeated id would open the first one only.
  const ids = new Set<string>();
  const rawProjects = list(root.projects)
    .map(record)
    .filter((project) => {
      const id = text(project.id);
      if (id === null || ids.has(id)) return false;
      ids.add(id);
      return true;
    });
  const projects = rawProjects.map(readProject);
  connectFamilies(projects, rawProjects);

  return {
    company: {
      name: text(company.name) ?? '',
      tagline: text(company.tagline),
      about: text(company.about),
      email: text(record(company.contact).email),
      links: readLinks(company.links),
    },
    projects,
  };
}

function readProject(raw: Record<string, unknown>): Project {
  return {
    id: text(raw.id) ?? '',
    name: text(raw.name) ?? text(raw.id) ?? '',
    status: text(raw.status) ?? '',
    statusNote: text(raw.status_note),
    tagline: text(raw.tagline),
    summary: text(raw.summary),
    description: text(raw.description),
    audience: text(raw.audience),
    category: text(raw.category),
    tags: [...new Set(list(raw.tags).map(text).filter((tag) => tag !== null))],
    license: text(raw.license),
    install: text(raw.install),
    links: readLinks(raw.links),
    highlights: list(raw.highlights)
      .map(record)
      .map((item) => ({ value: text(item.value), label: text(item.label) }))
      .filter((item) => item.value ?? item.label),
    features: list(raw.features)
      .map(record)
      .map((item) => ({ title: text(item.title), text: text(item.text) }))
      .filter((item) => item.title ?? item.text),
    image: text(raw.image),
    parent: null,
    children: [],
    featured: raw.featured === true,
    updated: text(raw.updated),
  };
}

/** Replaces parent ids with the projects themselves. Unknown ids are dropped. */
function connectFamilies(projects: Project[], rawProjects: Record<string, unknown>[]): void {
  const byId = new Map(projects.map((project) => [project.id, project]));
  projects.forEach((project, index) => {
    const parent = byId.get(text(rawProjects[index]?.parent) ?? '');
    if (!parent || parent === project) return;
    project.parent = parent;
    parent.children.push(project);
  });
}

function readLinks(raw: unknown): Link[] {
  return list(raw)
    .map(record)
    .flatMap((item) => {
      const url = text(item.url);
      const label = text(item.label) ?? url;
      return label === null ? [] : [{ kind: text(item.kind), label, href: safeHref(url) }];
    });
}

function text(value: unknown): string | null {
  if (typeof value === 'number') return String(value);
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
}
