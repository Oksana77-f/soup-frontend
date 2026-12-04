import { projectArt } from '../art';
import type { Company, Project, Site } from '../data';
import { dataText, h, headingSize, splitParagraphs } from '../dom';
import { cardSection, projectHref } from '../router';
import { STATUSES, STATUS_KEYS, statusBadge, statusDot, statusKey, statusText, type StatusKey } from '../status';
import { followPointer, wordmark } from '../wordmark';
import { filterBar } from './filters';
import { cardSpans } from './grid';
import { highlightList } from './parts';

/** With more projects the overview on the first screen shows totals, not names. */
const MAX_NAMES_IN_OVERVIEW = 6;
/** A longer opening paragraph moves below the first screen. */
const MAX_INTRO_LENGTH = 320;
const MAX_NUMBERS_ON_CARD = 3;
const MAX_FEATURES_ON_CARD = 3;

export function homeView({ company, projects }: Site): HTMLElement {
  const paragraphs = splitParagraphs(company.about);
  const hasIntro = (paragraphs[0]?.length ?? Infinity) <= MAX_INTRO_LENGTH;
  const cards = h('div', { class: 'cards' }, ...projectCards(projects));

  const home = h(
    'main',
    { class: 'home' },
    hero(company, hasIntro ? paragraphs[0]! : null, projects),
    h(
      'section',
      { class: 'projects', id: '/projects', 'aria-labelledby': 'projects-title' },
      h('h2', { id: 'projects-title' }, 'What each project does'),
      filterBar(projects, (matching) => cards.replaceChildren(...projectCards(matching))),
      cards,
    ),
    about(hasIntro ? paragraphs.slice(1) : paragraphs),
  );
  // A short text about the company is only on the first screen.
  (home.querySelector('.about') ?? home.querySelector('.hero-intro'))?.setAttribute('id', '/about');
  return home;
}

function hero(company: Company, intro: string | null, projects: Project[]): HTMLElement {
  const tagline = dataText('p', company.tagline, 'hero-tagline');
  if (tagline) tagline.dataset.size = headingSize(company.tagline!);
  const section = h(
    'section',
    { class: 'hero' },
    h('div', { class: 'hero-stage', 'aria-hidden': 'true' }, wordmark(company.name)),
    h('div', { class: 'hero-text' }, tagline, dataText('p', intro, 'hero-intro')),
    overview(projects),
  );
  followPointer(section);
  return section;
}

/** Answers the visitor's first question before they scroll: can I use it today? */
function overview(projects: Project[]): HTMLElement {
  const rows =
    projects.length <= MAX_NAMES_IN_OVERVIEW
      ? projects.map((project) => overviewRow(projectHref(project.id), project.name, project.status))
      : STATUS_KEYS.map((key): [StatusKey, Project[]] => [
          key,
          projects.filter((project) => statusKey(project.status) === key),
        ])
          .filter(([, group]) => group.length > 0)
          .map(([key, group]) =>
            overviewRow(`#/${key}`, group.length === 1 ? '1 project' : `${group.length} projects`, key),
          );
  return h('ul', { class: 'overview', 'aria-label': 'What you can use today' }, ...rows);
}

function overviewRow(href: string, name: string, status: string): HTMLElement {
  const text = status === 'other' ? STATUSES.other.meaning : statusText(status, 'meaning');
  return h(
    'li',
    { 'data-status': statusKey(status) },
    h('a', { href, dir: 'auto' }, name),
    h('p', { class: 'status' }, statusDot(), dataText('span', text)),
  );
}

function projectCards(projects: Project[]): HTMLElement[] {
  const onTablet = cardSpans(projects, 2);
  const onDesktop = cardSpans(projects, 3);
  const seen = new Set<StatusKey>();
  return projects.map((project, index) => {
    const element = card(project);
    element.style.setProperty('--tablet-span', String(onTablet[index]));
    element.style.setProperty('--desktop-span', String(onDesktop[index]));

    // The links in the overview lead to the first card with their status.
    const key = statusKey(project.status);
    if (!seen.has(key)) element.querySelector('.status')!.id = `/${key}`;
    seen.add(key);
    return element;
  });
}

function card(project: Project): HTMLElement {
  return h(
    'article',
    { class: project.featured ? 'card card-featured' : 'card', id: `/${cardSection(project.id)}` },
    h(
      'div',
      { class: 'card-layout' },
      projectArt(project),
      h(
        'div',
        { class: 'card-text' },
        statusBadge(project.status),
        h('h3', {}, h('a', { href: projectHref(project.id), dir: 'auto' }, project.name)),
        // The summary is written for everyone. Taglines can be slogans or jargon.
        dataText('p', project.summary ?? project.tagline, 'card-summary'),
        highlightList(project.highlights.slice(0, MAX_NUMBERS_ON_CARD)) ?? cardFeatures(project),
        project.audience &&
          h('p', { class: 'card-audience' }, h('b', {}, 'Who it is for'), dataText('span', project.audience)),
        dataText('p', project.statusNote, 'card-note'),
      ),
    ),
  );
}

/** Fills the large card of a project that has no numbers to show. */
function cardFeatures({ featured, features }: Project): HTMLElement | null {
  if (!featured || features.length === 0) return null;
  return h(
    'ul',
    { class: 'card-features' },
    ...features
      .slice(0, MAX_FEATURES_ON_CARD)
      .map((feature) => h('li', {}, dataText('b', feature.title), dataText('span', feature.text))),
  );
}

function about(paragraphs: string[]): HTMLElement | null {
  if (paragraphs.length === 0) return null;
  return h(
    'section',
    { class: 'about' },
    h('h2', {}, 'About'),
    h('div', {}, ...paragraphs.map((paragraph) => dataText('p', paragraph))),
  );
}
