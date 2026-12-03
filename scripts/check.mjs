// Repeats the automatic checks of the brief on dist: npm run build && npm run check
import { mkdir, readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import hard from '../fixtures/hard.mjs';
import { serve } from './server.mjs';

const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const publicSite = await json('public/site.json');
const sets = {
  public: publicSite,
  stress: await json('fixtures/stress.json'),
  single: await json('fixtures/single.json'),
  hard,
};
const sizes = [[360, 800], [768, 1024], [1440, 900]];
const problems = [];
const expect = (condition, message) => condition || problems.push(message);
const squash = (text) => text.replace(/\s+/g, ' ').trim();

await checkDistSize();
await mkdir('reports', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, site] of Object.entries(sets)) {
  const server = await serve(JSON.stringify(site));
  for (const [width, height] of sizes) await checkSet(`${name} ${width}`, site, server.url, { width, height });
  server.close();
}
await browser.close();

for (const problem of new Set(problems)) console.log(`✗ ${problem}`);
console.log(problems.length ? `${problems.length} problems` : '✓ All checks passed');
process.exitCode = problems.length ? 1 : 0;

async function checkDistSize() {
  let total = 0;
  for (const file of await readdir('dist', { recursive: true })) total += (await stat(join('dist', file))).size;
  expect(total < 15_000_000, `dist is too big: ${total}`);
}

async function checkSet(label, site, url, viewport) {
  const page = await browser.newPage({ viewport });
  let bytes = 0;
  let where = `${label} home`;
  page.on('pageerror', (error) => problems.push(`${where}: ${error.message}`));
  page.on('request', (request) => {
    const isOwn = request.url().startsWith(url) || request.url().startsWith('data:');
    expect(isOwn, `${where}: outside request ${request.url()}`);
  });
  page.on('response', async (response) => {
    const path = response.url().replace(url, '');
    expect(response.ok() || path.startsWith('images/'), `${where}: failed request ${path}`);
    bytes += (await response.body().catch(() => '')).length;
  });

  await page.goto(url, { waitUntil: 'networkidle' });
  expect(bytes < 1_500_000, `${where}: first load is ${bytes} bytes`);
  const home = squash(await page.innerText('body'));
  for (const text of [site.company.name, ...site.projects.map((project) => project.name)]) {
    expect(home.includes(squash(text)), `${where}: no "${text.slice(0, 40)}"`);
  }
  if (site !== publicSite) {
    const html = await page.content();
    for (const text of [publicSite.company.name, ...publicSite.projects.map((project) => project.name)]) {
      expect(!html.toLowerCase().includes(text.toLowerCase()), `${where}: "${text}" from the public data`);
    }
  }
  await checkLayout(page, where);
  await page.screenshot({ path: `reports/${label.replace(' ', '-')}.png`, fullPage: true });

  for (const project of site.projects) {
    where = `${label} ${project.id}`;
    await page.evaluate((id) => (location.hash = `#/projects/${id}`), project.id);
    await page.waitForFunction((name) => document.querySelector('main h1')?.textContent === name, project.name);
    const text = squash(await page.innerText('main'));
    for (const value of visibleValues(project, site)) {
      expect(text.includes(squash(value)), `${where}: no "${value.slice(0, 40)}"`);
    }
    await checkLayout(page, where);
  }
  await page.close();
}

function visibleValues(project, site) {
  const { links, highlights, features, tags, description } = project;
  const simple = ['name', 'tagline', 'summary', 'status_note', 'audience', 'category', 'license', 'install', 'updated'];
  return [
    ...simple.map((field) => project[field]),
    ...(description ?? '').split('\n\n'),
    ...(tags ?? []),
    ...(links ?? []).map((link) => link.label),
    ...(highlights ?? []).flatMap((item) => [item.value, item.label]),
    ...(features ?? []).flatMap((item) => [item.title, item.text]),
    site.projects.find((other) => other.id === project.parent)?.name,
  ].filter(Boolean);
}

async function checkLayout(page, where) {
  const found = await page.evaluate(() => {
    const issues = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) issues.push(`horizontal scroll ${root.scrollWidth}`);
    if (/\b(null|undefined|NaN)\b|\[object/.test(document.body.innerText)) issues.push('null or undefined in the text');
    if (document.title.includes('XSS')) issues.push('code from the data was run');

    for (const link of document.links) {
      if (!/^(https?|mailto):$/.test(link.protocol)) issues.push(`unsafe link ${link.href}`);
    }

    const visible = [...document.body.querySelectorAll('*')].filter((element) => element.checkVisibility());
    for (const element of visible) {
      const style = getComputedStyle(element);
      const name = `${element.tagName.toLowerCase()}.${element.className}`;
      const isClipped = element.textContent && style.overflowX !== 'visible' && element.scrollWidth > element.clientWidth + 1;
      if (isClipped && element !== root && element.tagName !== 'SELECT') issues.push(`cut text in ${name}`);
      const isEmpty = !element.textContent && !element.closest('svg, select, img, input, [role=status], [aria-hidden=true]') && !element.querySelector('svg, img, input');
      if (isEmpty && element.tagName !== 'BR') issues.push(`empty element ${name}`);
    }

    // Pieces of text must not cover one another.
    const boxes = visible
      .filter((element) => [...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim()))
      .flatMap((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        return [{ element, left, right, top, bottom }];
      });
    boxes.forEach((a, index) => {
      for (const b of boxes.slice(index + 1)) {
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (width > 2 && height > 6 && !a.element.contains(b.element) && !b.element.contains(a.element)) {
          issues.push(`"${a.element.textContent.slice(0, 20)}" covers "${b.element.textContent.slice(0, 20)}"`);
        }
      }
    });
    return issues;
  });
  for (const issue of found) problems.push(`${where}: ${issue}`);
}
