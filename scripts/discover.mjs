import { CURATED } from '../src/data/config.js';

const owner = 'yshjain19';
const existingIds = new Set(CURATED.map(p => p.githubId).filter(Boolean));
const existingUrls = new Set(CURATED.map(p => p.repo?.toLowerCase()));

export function homepage(repo) {
  const pages = repo.has_pages ? `https://${owner}.github.io/${repo.name}/` : null;
  if (!repo.homepage) return pages;
  try {
    const url = new URL(repo.homepage);
    if (url.protocol === 'https:' && !url.username && !url.password && url.hostname.includes('.')) {
      return url.href;
    }
  } catch { /* Use Pages or the repository for malformed links. */ }
  return pages;
}

export function discover(repositories) {
  const projects = new Map();
  for (const r of repositories) {
    if (r.private !== false || r.fork || r.owner?.login.toLowerCase() !== owner ||
        !Number.isSafeInteger(r.id) || !/^[\w.-]+$/.test(r.name)) continue;
    const repo = `https://github.com/${owner}/${r.name}`;
    if (existingIds.has(r.id) || existingUrls.has(repo.toLowerCase())) continue;
    const tags = [...new Set([r.language, ...(r.topics || [])].filter(Boolean))].slice(0, 3);
    projects.set(r.id, {
      id: `github-${r.id}`,
      name: r.name.replace(/[-_]+/g, ' ').trim() || r.name,
      category: 'GitHub',
      description: r.description?.trim().slice(0, 200) || 'Explore the source code and project history on GitHub.',
      tags: tags.length ? tags : ['GitHub'],
      repo,
      homepage: homepage(r),
      created: r.created_at,
    });
  }
  return [...projects.values()].sort((a, b) => b.created.localeCompare(a.created));
}
