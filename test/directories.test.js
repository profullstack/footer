import test from 'node:test';
import assert from 'node:assert/strict';
import directories from '../src/directories.js';
import template from '../src/template.js';
import { renderFooter } from '../src/render.js';

test('launch directories: unique https origins with names', () => {
  assert.ok(directories.length > 400);
  assert.equal(new Set(directories.map(([u]) => u)).size, directories.length);
  for (const [u, name] of directories) {
    assert.equal(new URL(u).origin, u);
    assert.ok(u.startsWith('https://') && name.trim(), u);
  }
});

test('every directory is a followed link in the server HTML once, with its favicon, and claims no listing', () => {
  const html = renderFooter(template, { site: 'https://example.com/' });
  for (const [u] of directories) {
    assert.equal(html.split(`<a class="pfs-footer__dir" href="${u}" rel="noopener">`).length, 2, u);
    const host = new URL(u).host.replace(/^www\./, '');
    assert.ok(html.includes(`src="https://www.google.com/s2/favicons?domain=${host}&amp;sz=64"`), u);
  }
  assert.doesNotMatch(html, /nofollow/);
});

test('the strip scrolls, pauses, and respects reduced motion', () => {
  const html = renderFooter(template, { site: 'https://example.com/' });
  assert.match(html, /@keyframes pfs-footer-scroll/);
  assert.match(html, /focus-within[^}]*animation-play-state:paused/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});
