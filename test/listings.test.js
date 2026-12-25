import test from 'node:test';
import assert from 'node:assert/strict';
import listings from '../src/listings.js';
import template from '../src/template.js';
import { footerHtml, resetTemplateCache, siteListings } from '../src/index.js';
import { renderFooter } from '../src/render.js';

const featured = (html) => [...html.matchAll(/<a [^>]*pfs-footer__badge--directory[^>]*href="([^"]+)"/g)].map((m) => m[1]);

test('each site links to its own listing under its own id, and to nobody else\'s', () => {
  const c0 = featured(renderFooter(template, { site: 'https://c0mpute.com/' }));
  const pf = featured(renderFooter(template, { site: 'https://www.profullstack.com/x' }));
  // These directories drop a free listing when the listed homepage stops carrying the badge.
  for (const d of ['thedevtoolsdir.com', 'thedevtoolsindex.com', 'thedevtoolslist.com', 'thesaasdir.com', 'saaslineup.com']) assert.ok(c0.includes(`https://${d}/product/c0mpute?ref=badge`), d);
  for (const d of ['theaitoolsdir.com', 'indielineup.com']) assert.ok(pf.includes(`https://${d}/product/profullstack?ref=badge`), d);
  assert.ok(pf.includes('https://twelve.tools/'));
  assert.equal(c0.length, listings['c0mpute.com'].length);
  assert.equal(pf.length, listings['profullstack.com'].length);
  assert.ok(!c0.some((u) => /profullstack/.test(u)) && !pf.some((u) => /c0mpute/.test(u)));
});

test('a site with no listing shows none, and no marker is left in the HTML', () => {
  const html = renderFooter(template, { site: 'https://stencilpad.com/' });
  assert.deepEqual(featured(html), []);
  assert.doesNotMatch(html.replace(/<style[\s\S]*?<\/style>/, ''), /data-pfs-for|\/product\/(c0mpute|profullstack)/);
});

test('listings passed in, or read live, replace the template\'s; false shows none', () => {
  const mine = [{ url: 'https://dir.example/product/acme', name: 'Dir <b>', badge_url: 'https://dir.example/badge/acme.svg' }, { url: 'https://plain.example/t/acme', name: 'Plain' }];
  const html = renderFooter(template, { site: 'https://c0mpute.com/', listings: mine });
  assert.deepEqual(featured(html), ['https://dir.example/product/acme?ref=badge']);
  assert.ok(html.includes('alt="Featured on Dir &lt;b&gt;"'));
  assert.ok(html.includes('<a href="https://plain.example/t/acme" rel="noopener">Featured on Plain</a>'));
  assert.deepEqual(featured(renderFooter(template, { site: 'https://c0mpute.com/', listings: false })), []);
  const evil = renderFooter(template, { site: 'https://a.test/', listings: [{ url: 'javascript:alert(1)' }, { url: 'http://x.test/' }, { url: 'https://ok.test/a', name: 'x', badge_url: 'javascript:1' }] });
  assert.doesNotMatch(evil, /javascript:|http:\/\/x\.test/);
});

test('a badge copied from embed code is printed exactly, with its data attributes only', () => {
  const html = renderFooter(template, { site: 'https://a.test/', listings: [{ url: 'https://d.dev/product/acme', name: 'D', badge_url: 'https://d.dev/badge/acme.svg', attrs: { 'data-d-badge': 'ac"me', onclick: 'x', 'data-pfs-for': 'y' } }] });
  assert.ok(html.includes('href="https://d.dev/product/acme" rel="noopener" data-d-badge="ac&quot;me"><img'), html.slice(html.indexOf('d.dev') - 200, html.indexOf('d.dev') + 200));
  assert.doesNotMatch(html, /onclick/);
});

test('footerHtml reads the site\'s listings from SubmitFleet, and keeps going without it', async () => {
  const real = globalThis.fetch;
  const asked = [];
  const answer = (listingsReply) => async (u) => {
    asked.push(String(u));
    return String(u).includes('/badges/') ? listingsReply() : new Response(JSON.stringify(template));
  };
  try {
    resetTemplateCache();
    globalThis.fetch = answer(() => new Response(JSON.stringify({ listings: [{ url: 'https://new.example/product/stencil', name: 'New', badge_url: 'https://new.example/badge/stencil.svg' }] })));
    assert.deepEqual(featured(await footerHtml({ site: 'https://www.stencilpad.com/' })), ['https://new.example/product/stencil?ref=badge']);
    assert.ok(asked.includes('https://submitfleet.pwa.pit.world/badges/stencilpad.com.json'));
    for (const broken of [() => new Response('no', { status: 503 }), () => Promise.reject(new Error('down')), () => new Response('{"listings":[]}')]) {
      resetTemplateCache();
      globalThis.fetch = answer(broken);
      assert.equal(featured(await footerHtml({ site: 'https://c0mpute.com/' })).length, listings['c0mpute.com'].length);
    }
    // Pinned: nothing but the pinned template is read.
    resetTemplateCache();
    asked.length = 0;
    await footerHtml({ site: 'https://c0mpute.com/', version: '0.9.1' });
    assert.ok(!asked.some((u) => u.includes('/badges/')));
  } finally {
    globalThis.fetch = real;
    resetTemplateCache();
  }
  assert.equal(typeof siteListings, 'function');
});
