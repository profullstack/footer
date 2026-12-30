import test from 'node:test';
import assert from 'node:assert/strict';
import directories, { named } from '../src/directories.js';
import template from '../src/template.js';
import { renderFooter } from '../src/render.js';

test('launch directories: unique https origins with names', () => {
  assert.ok(directories.length > 400);
  assert.equal(new Set(directories.map(([u]) => u)).size, directories.length);
  for (const [u, name] of directories) {
    // An origin, except where a directory's own check wants one page.
    assert.ok(new URL(u).origin === u || u === 'https://www.promptfrenzy.com/directory', u);
    assert.ok(u.startsWith('https://') && name.trim(), u);
  }
});

test('every directory is a followed link once: a square icon with its name as alt text, or its name when it has no icon', () => {
  const html = renderFooter(template, { site: 'https://example.com/' });
  let names = 0;
  for (const [u, name] of directories) {
    const at = html.split(`<a class="pfs-footer__dir" href="${u}" rel="noopener"`);
    assert.equal(at.length, 2, u);
    const link = at[1].slice(0, at[1].indexOf('</a>'));
    const host = new URL(u).host.replace(/^www\./, '');
    const safe = name.replace(/&/g, '&amp;');
    if (named.has(host)) {
      names++;
      assert.equal(link, `>${safe}`);
    } else {
      assert.ok(link.includes(`src="https://www.google.com/s2/favicons?domain=${host}&amp;sz=64" alt="${safe}"`), u);
      assert.ok(link.endsWith('>') && !link.includes(`>${safe}`), `${u} shows text`);
    }
  }
  assert.equal(names, named.size);
  assert.doesNotMatch(html, /nofollow/);
});

test('the strip scrolls, pauses, and respects reduced motion', () => {
  const html = renderFooter(template, { site: 'https://example.com/' });
  assert.match(html, /@keyframes pfs-footer-scroll/);
  assert.match(html, /focus-within[^}]*animation-play-state:paused/);
  assert.match(html, /prefers-reduced-motion:reduce/);
});

test('the icon rows come before every wide badge, so they show at rest', () => {
  const html = renderFooter(template, { site: 'https://c0mpute.com/' });
  const track = html.slice(html.indexOf('pfs-footer__track">'));
  const icons = track.indexOf('<span class="pfs-footer__dirs">');
  assert.ok(icons > 0);
  assert.ok(icons < track.indexOf('<a class="pfs-footer__badge'));
});

test('the strip keeps its width in a row layout, and a wrapping site footer is not hidden', () => {
  const html = renderFooter(template, { site: 'https://example.com/' });
  assert.match(html, /\.pfs-footer__strip\{[^}]*width:100%/);
  assert.match(html, /footer[^,{]*:not\(:has\(\[data-pfs-footer\]/);
});
