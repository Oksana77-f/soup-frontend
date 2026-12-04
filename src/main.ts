import './styles/base.css';
import './styles/home.css';
import './styles/project.css';
import './styles/wordmark.css';
import { loadSite, type Site } from './data';
import { h } from './dom';
import { sortProjects } from './order';
import { cardSection, parseRoute } from './router';
import { STATUS_KEYS } from './status';
import { homeView } from './views/home';
import { pageFooter, pageHeader } from './views/layout';
import { missingProjectView, projectView } from './views/project';

const app = document.querySelector<HTMLDivElement>('#app')!;

try {
  const site = await loadSite();
  start({ ...site, projects: sortProjects(site.projects) });
} catch (error) {
  console.warn(error);
  app.append(h('main', { class: 'load-error' }, h('p', {}, 'The content did not load. Reload the page to try again.')));
}

function start(site: Site): void {
  // Kept between visits, so Back returns to the same list with the same filters.
  let home: HTMLElement | null = null;
  let openProjectId: string | null = null;

  const showProject = (id: string): void => {
    const project = site.projects.find((candidate) => candidate.id === id);
    openProjectId = id;
    document.title = [project?.name, site.company.name].filter(Boolean).join(' · ');
    app.replaceChildren(
      pageHeader(site.company, false),
      project ? projectView(project) : missingProjectView(),
      pageFooter(site),
    );
  };

  const showHome = (section: string | null): void => {
    const isInList = STATUS_KEYS.some((key) => key === section) || section?.startsWith(cardSection(''));
    const isFilteredOut = isInList && !home?.querySelector(`[id="/${section}"]`);
    if (!home || isFilteredOut) home = homeView(site); // Starts again without filters.
    document.title = site.company.name;
    if (home.isConnected) return;
    app.replaceChildren(pageHeader(site.company, true), home, pageFooter(site));
    markCard(openProjectId);
    openProjectId = null;
  };

  const showRoute = (isFirst: boolean): void => {
    const route = parseRoute(location.hash);
    if (route.view === 'project') showProject(route.id);
    else showHome(route.section);

    // On Back and Forward the browser restores the scroll position itself.
    const isNewEntry = history.state === null;
    if (!isNewEntry) return;
    history.replaceState({ visited: true }, '');

    const target = route.view === 'home' && route.section ? document.getElementById(`/${route.section}`) : null;
    if (target) target.scrollIntoView();
    else if (!isFirst) scrollTo({ top: 0, behavior: 'instant' });
    if (route.view === 'project' && !isFirst) app.querySelector('h1')?.focus({ preventScroll: true });
  };

  addEventListener('popstate', () => showRoute(false));
  showRoute(true);
}

/** After reading a project, shows the visitor where they were in the list. */
function markCard(projectId: string | null): void {
  if (projectId === null) return;
  const card = document.getElementById(`/${cardSection(projectId)}`);
  // The browser clears the focus right after popstate, so this waits for it.
  setTimeout(() => card?.querySelector('a')?.focus({ preventScroll: true }));
  card?.classList.add('card-returned');
  card?.addEventListener('animationend', () => card.classList.remove('card-returned'), { once: true });
}
