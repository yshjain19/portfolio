import test from 'node:test';
import assert from 'node:assert/strict';
import { discover } from './discover.mjs';
import { CURATED, PROJECTS, FEATURED_COUNT } from '../src/data/config.js';

const example = {
  private: false, owner: { login: 'yshjain19' }, id: 123,
  name: 'new-project', created_at: '2026-12-31', language: 'JavaScript',
};

test('preserve the first six cards and skip curated, duplicate, private and forked repos', () => {
  assert.equal(FEATURED_COUNT, 6);
  assert.deepEqual(PROJECTS.slice(0, 6), CURATED.slice(0, 6));
  const results = discover([example, example, { ...example, id: 234, private: true },
    { ...example, id: 235, fork: true }, { ...example, id: CURATED[0].githubId },
    { ...example, id: 456, name: 'SVVV_Notes' }]);
  assert.equal(results.length, 1);
  assert.equal(results[0].repo, 'https://github.com/yshjain19/new-project');
  assert.equal(results[0].homepage, null);
});

test('prefer website, fall back to Pages, sort new projects first', () => {
  const [newer, older] = discover([
    { ...example, has_pages: true, homepage: 'javascript:alert(1)' },
    { ...example, id: 567, name: 'app', created_at: '2027-01-02', homepage: 'https://example.com' },
  ]);
  assert.equal(newer.homepage, 'https://example.com/');
  assert.equal(older.homepage, 'https://yshjain19.github.io/new-project/');
});
