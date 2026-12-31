import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { discover } from './discover.mjs';

const manifest = 'src/data/github.json';
const directory = 'public/github';
const old = JSON.parse(await readFile(manifest, 'utf8'));
const input = JSON.parse(await readFile(process.argv[2], 'utf8')).flat();
if (!input.some(r => r.id === 1414043087 && r.private === false)) {
  throw new Error('Incomplete GitHub response. Keeping the last successful sync.');
}
const projects = discover(input);
await mkdir(directory, { recursive: true });
let browser;

async function capture(url) {
  browser ??= await chromium.launch({
    channel: process.platform === 'win32' ? 'msedge' : 'chrome',
    chromiumSandbox: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    colorScheme: 'dark', reducedMotion: 'reduce', acceptDownloads: false,
    serviceWorkers: 'block',
  });
  try {
    await page.route('**/*', route => {
      const { protocol, hostname } = new URL(route.request().url());
      if (protocol !== 'https:' || !hostname.includes('.') ||
          /(^|\.)(localhost|internal|local)$|^\d+\.\d+\.\d+\.\d+$/.test(hostname)) {
        return route.abort();
      }
      return route.continue();
    });
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      if (response?.ok()) break;
      if (response?.status() !== 503 || attempt === 2) throw new Error('Website not ready');
      await page.waitForTimeout(12000);
    }
    await page.waitForTimeout(2600);
    if (/application loading|just a moment|site not found|page not found/i.test(await page.title())) {
      throw new Error('Loading or error page');
    }
    return await page.screenshot({ type: 'jpeg', quality: 83, animations: 'disabled', timeout: 12000 });
  } finally {
    await page.close();
  }
}

try {
  if (process.argv.includes('--smoke')) {
    const image = await capture('https://yshjain19.github.io/University-Finder/');
    if (image.length < 3000) throw new Error('Screenshot smoke test failed');
    console.log('Browser screenshot OK');
  }
  for (const project of projects) {
    const previous = old.find(p => p.id === project.id);
    const target = project.homepage || project.repo;
    if (previous?.captured === target && previous.thumbnail && existsSync('public' + previous.thumbnail)) {
      Object.assign(project, { captured: target, thumbnail: previous.thumbnail, live: previous.live });
      continue;
    }
    for (const url of new Set([target, project.repo])) {
      try {
        const image = await capture(url);
        const thumbnail = `/github/${project.id}.jpg`;
        await writeFile('public' + thumbnail, image);
        Object.assign(project, { captured: url, thumbnail, live: url === project.repo ? undefined : url });
        break;
      } catch (err) {
        console.warn('Preview failed for', project.id, err.message.split('\n')[0]);
      }
    }
    if (!project.thumbnail && previous?.thumbnail && previous.homepage === project.homepage) {
      Object.assign(project, { captured: previous.captured, thumbnail: previous.thumbnail, live: previous.live });
    }
  }
} finally {
  await browser?.close();
}

const keep = new Set(projects.map(p => p.thumbnail));
for (const file of await readdir(directory)) {
  if (/^github-\d+\.jpg$/.test(file) && !keep.has('/github/' + file)) await unlink(directory + '/' + file);
}
await writeFile(manifest, JSON.stringify(projects, null, 2) + '\n');
console.log(`Synced ${projects.length} additional public projects.`);
