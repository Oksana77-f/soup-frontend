import { projectArt } from '../art';
import type { Company, Project, Site } from '../data';
import { dataText, group, h, headingSize, splitParagraphs } from '../dom';
import { cardSection, projectHref } from '../router';
import { statusBadge, statusDot, statusKey, statusText } from '../status';
import { followPointer, wordmark } from '../wordmark';
import { filterBar } from './filters';
import { cardSpans } from './grid';
import { highlightList } from './parts';

/** With more projects the last place of the overview links to the whole list. */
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
      projects.length > 0 && h('h2', { id: 'projects-title' }, 'What each project does'),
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
    group('div', { class: 'hero-text' }, tagline, dataText('p', intro, 'hero-intro')),
    overview(projects),
  );
  followPointer(section);
  return section;
}

/** Answers the visitor's first question before they scroll: can I use it today? */
function overview(projects: Project[]): HTMLElement | null {
  if (projects.length === 0) return null;
  const isLong = projects.length > MAX_NAMES_IN_OVERVIEW;
  const shown = isLong ? projects.slice(0, MAX_NAMES_IN_OVERVIEW - 1) : projects;
  const rest = projects.length - shown.length;
  return h(
    'ul',
    { class: 'overview', 'aria-label': 'What you can use today' },
    ...shown.map((project) =>
      h(
        'li',
        { 'data-status': statusKey(project.status) },
        h('a', { href: projectHref(project.id), dir: 'auto' }, project.name),
        h('p', { class: 'status' }, statusDot(), dataText('span', statusText(project.status, 'meaning'))),
      ),
    ),
    isLong &&
      h(
        'li',
        { class: 'overview-more' },
        h('a', { href: '#/projects' }, `${rest} more projects`),
        h('p', {}, 'All of them are below'),
      ),
  );
}

function projectCards(projects: Project[]): HTMLElement[] {
  const onTablet = cardSpans(projects, 2);
  const onDesktop = cardSpans(projects, 3);
  return projects.map((project, index) => {
    const element = card(project);
    element.style.setProperty('--tablet-span', String(onTablet[index]));
    element.style.setProperty('--desktop-span', String(onDesktop[index]));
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
        // The whole card is a link. This says so on screens without a pointer.
        h('p', { class: 'card-more', 'aria-hidden': 'true' }, 'Details →'),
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
