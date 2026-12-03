import type { Project } from '../data';
import { h } from '../dom';
import { STATUSES, STATUS_KEYS, statusKey } from '../status';

/** A shorter list is easier to read than to filter. */
const MIN_PROJECTS = 7;

export function filterBar(projects: Project[], onChange: (matching: Project[]) => void): HTMLElement | null {
  if (projects.length < MIN_PROJECTS) return null;

  const search = h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search projects' });
  const category = select('Category', 'Any category', unique(projects.flatMap((project) => project.category ?? [])));
  const tag = select('Tag', 'Any tag', unique(projects.flatMap((project) => project.tags)));
  const result = h('p', { role: 'status' });
  const clear = h('button', { type: 'button' }, 'Clear');
  clear.hidden = true;

  const form = h(
    'form',
    { class: 'filters', role: 'search' },
    statusChips(projects),
    h('div', { class: 'filter-fields' }, search, category, tag, clear),
    result,
  );

  const apply = () => {
    const status = new FormData(form).get('status');
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const matching = projects.filter(
      (project) =>
        (!status || statusKey(project.status) === status) &&
        (!category.value || project.category === category.value) &&
        (!tag.value || project.tags.includes(tag.value)) &&
        words.every((word) => searchText(project).includes(word)),
    );
    const isFiltered = matching.length < projects.length;
    clear.hidden = !isFiltered;
    if (!isFiltered) result.textContent = '';
    else if (matching.length === 0) result.textContent = 'No projects match. Try fewer words or filters.';
    else result.textContent = `${matching.length} of ${projects.length} projects`;
    onChange(matching);
  };

  form.addEventListener('input', apply);
  form.addEventListener('submit', (event) => event.preventDefault());
  clear.addEventListener('click', () => {
    form.reset();
    apply();
    search.focus();
  });
  return form;
}

function statusChips(projects: Project[]): HTMLElement {
  const chip = (value: string, label: string, count: number) =>
    h(
      'label',
      {},
      h('input', { type: 'radio', name: 'status', value, checked: value === '' }),
      h('span', {}, `${label} ${count}`),
    );
  const chips = STATUS_KEYS.flatMap((key) => {
    const count = projects.filter((project) => statusKey(project.status) === key).length;
    return count > 0 ? [chip(key, STATUSES[key].label, count)] : [];
  });
  return h(
    'fieldset',
    { class: 'chips' },
    h('legend', { class: 'visually-hidden' }, 'Status'),
    chip('', 'All', projects.length),
    ...chips,
  );
}

function select(label: string, anyLabel: string, options: string[]): HTMLSelectElement {
  const element = h(
    'select',
    { 'aria-label': label },
    h('option', { value: '' }, anyLabel),
    ...options.map((option) => h('option', { value: option }, option)),
  );
  element.hidden = options.length < 2;
  return element;
}

function unique(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function searchText(project: Project): string {
  const { name, tagline, summary, audience, category, tags } = project;
  return [name, tagline, summary, audience, category, ...tags].join(' ').toLowerCase();
}
