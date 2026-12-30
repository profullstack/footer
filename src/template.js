// The footer itself, as data. This object is what changes between releases:
// it is published as template.json and every installed copy fetches the
// @latest one at render time (see index.js), so a release reaches every site
// without a redeploy. Placeholders: {{name}} is escaped, {{{name}}} is raw
// (only for values this package builds itself), {{#name}}...{{/name}} keeps
// the block when the value is non-empty.
//
// Bump `renderer` only when the template needs placeholders an older
// render.js does not fill; older installs then keep their bundled template.

import directories, { named } from './directories.js';
import listings from './listings.js';
import { listingBadge } from './render.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const listingBadges = Object.entries(listings).flatMap(([host, own]) => own.map((l) => listingBadge(l, host))).join('');
// Installs older than 0.9.0 print every site's listings; these rules leave each site its own.
const listingCss = Object.keys(listings).map((h) => `.pfs-footer [data-pfs-site*="/${h}/"] a[data-pfs-for="${h}"],.pfs-footer [data-pfs-site*=".${h}/"][data-pfs-site*="/www."] a[data-pfs-for="${h}"]{display:inline-block}`);
// Each launch directory is its square favicon and nothing else (0.10.0): the names made the strip so long that
// nobody saw the end of it. The name stays as the image's alt text and the link's tooltip, which is what screen
// readers, search engines and the directories' own backlink checks read. The icon is Google's favicon service
// keyed on the host, as in SubmitFleet's catalog. This is the directory's own mark, not a "Featured on" badge;
// those still wait until a listing is live.
const dirIcon = (href) => {
  try {
    return `https://www.google.com/s2/favicons?domain=${new URL(href).host.replace(/^www\./, '')}&sz=64`;
  } catch {
    return '';
  }
};
const directoryLinks = directories
  .map(([href, name]) => {
    if (named.has(new URL(href).host.replace(/^www\./, ''))) return `<a class="pfs-footer__dir" href="${href}" rel="noopener">${esc(name)}</a>`;
    // loading="eager": the strip is overflow-hidden and transform-animated, so a lazy image clipped off to the
    // right never intersects the viewport and never loads (0.9.4 shipped lazy: 7 of 454 icons appeared).
    return `<a class="pfs-footer__dir" href="${href}" rel="noopener" title="${esc(name)}"><img class="pfs-footer__dir-ico" src="${esc(dirIcon(href))}" alt="${esc(name)}" width="20" height="20" loading="eager" decoding="async"></a>`;
  })
  .join('');

export default {
  version: '0.10.2',
  renderer: 1,
  css: [
    '.pfs-footer{--pfs-footer-muted:color-mix(in srgb,currentColor 62%,transparent);--pfs-footer-gap:.5rem 1.25rem;--pfs-footer-size:.875rem;',
    'border-top:1px solid color-mix(in srgb,currentColor 14%,transparent);font-size:var(--pfs-footer-size);line-height:1.5;color:inherit}',
    // Hide stray local <footer> rows, but never the pit.world snippet line ([data-pit-footer] / [data-net-footer]):
    // it is the "<site> is part of the Profullstack network" / pit.world line that goes last in <body>.
    // A site footer that wraps this one stays (0.10.2): hiding it hid this footer too.
    'html:has([data-pfs-footer]) footer:not([data-pfs-footer]):not([data-profullstack-footer]):not(:has([data-pfs-footer],[data-profullstack-footer])),html:has([data-profullstack-footer]) footer:not([data-pfs-footer]):not([data-profullstack-footer]):not(:has([data-pfs-footer],[data-profullstack-footer])){display:none!important}',
    '.pfs-footer__inner{max-width:72rem;margin:0 auto;padding:.85rem 1rem;display:flex;flex-direction:column;align-items:center;gap:.4rem;text-align:center}',
    '.pfs-footer a{color:var(--pfs-footer-muted);text-decoration:none}',
    '.pfs-footer a:hover,.pfs-footer a:focus-visible{color:inherit;text-decoration:underline}',
    '.pfs-footer__links{display:flex;flex-wrap:wrap;justify-content:center;gap:.35rem 1rem}',
    '.pfs-footer__ring{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.4rem}',
    '.pfs-footer__badges{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.4rem}',
    '.pfs-footer a.pfs-footer__badge{display:inline-block;line-height:0}',
    '.pfs-footer__badge img{display:block;width:200px;height:44px;max-width:100%}',
    '.pfs-footer__badge--site img{width:auto;height:auto}',
    '.pfs-footer__badge--publisher img{width:26px;height:26px;max-width:none;object-fit:contain}',
    // Our own directories (built.indie, PwaMart, SaaSRow) have their own row that never moves: the strip below it scrolls,
    // so anything in it is out of sight seconds after the page loads. A site's own pwamartHref/builtIndieHref icon is
    // rendered inside the strip by the installed package; it would be a second copy, so CSS hides it there.
    '.pfs-footer a.pfs-footer__badge--publisher{box-sizing:border-box;height:36px;padding:2px 10px 2px 4px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:6px;color:inherit;font-size:.8125rem;font-weight:600;line-height:1;white-space:nowrap;text-decoration:none}',
    '.pfs-footer a.pfs-footer__badge--publisher{display:inline-flex;align-items:center;gap:.4rem}',
    '.pfs-footer__track a.pfs-footer__badge--publisher{display:none}',
    '.pfs-footer__badge--publisher[href*="built.indie"]::after{content:"built.indie";content:"built.indie"/""}',
    '.pfs-footer__badge--publisher[href*="pwamart.com"]::after{content:"PwaMart";content:"PwaMart"/""}',
    '.pfs-footer__badge--publisher[href*="saasrow"]::after{content:"SaaSRow";content:"SaaSRow"/""}',
    '.pfs-footer__badge--square img{width:32px;height:32px;max-width:none;object-fit:contain}',
    '.pfs-footer__badge--c0mpute img{width:136px;height:auto;aspect-ratio:170/36;max-width:none;opacity:.85}',
    '.pfs-footer__badge--c0mpute:hover img,.pfs-footer__badge--c0mpute:focus-visible img{opacity:1}',
    // One scrolling strip: an icon link to each launch directory, then the badges. It drifts to its end and back
    // (no duplicated copy, so every link is in the HTML once), stops on hover, press or keyboard focus, and
    // becomes a normal swipeable row when the visitor asks for reduced motion.
    // width:100%: where a site lays the footer out as a row, a size container has no width of its own and vanished.
    '.pfs-footer__strip{align-self:stretch;width:100%;flex-shrink:0;container-type:inline-size;overflow:hidden;padding-block:3px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 1.5rem calc(100% - 1.5rem),transparent);mask-image:linear-gradient(90deg,transparent,#000 1.5rem calc(100% - 1.5rem),transparent)}',
    '.pfs-footer__badges.pfs-footer__track{flex-wrap:nowrap;justify-content:flex-start;gap:.9rem;width:max-content;min-width:100%;box-sizing:border-box;padding-inline:1.5rem;animation:pfs-footer-scroll 180s linear infinite alternate}',
    '.pfs-footer__track>*{flex:none}',
    '.pfs-footer__track>a:not(.pfs-footer__badge){font-size:.8125rem;white-space:nowrap}',
    '.pfs-footer__strip:hover .pfs-footer__track,.pfs-footer__strip:active .pfs-footer__track,.pfs-footer__strip:focus-within .pfs-footer__track{animation-play-state:paused}',
    '@keyframes pfs-footer-scroll{to{transform:translateX(min(0px,calc(100cqw - 100%)))}}',
    '@media (prefers-reduced-motion:reduce){.pfs-footer__strip{overflow-x:auto}.pfs-footer__badges.pfs-footer__track{animation:none}}',
    '.pfs-footer__badge--directory img{width:auto;height:32px;max-width:none}',
    // Launch directories: two rows of square icons, 24px targets. The few without an icon show their name.
    '.pfs-footer__dirs{display:grid;grid-auto-flow:column;grid-template-rows:24px 24px;gap:0 .4rem;align-items:center;justify-items:center}',
    '.pfs-footer__dirs>a.pfs-footer__dir{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;font-size:.75rem;line-height:1;white-space:nowrap}',
    '.pfs-footer__dir-ico{width:20px;height:20px;border-radius:4px;object-fit:contain}',
    '.pfs-footer a[data-pfs-for]{display:none}',
    ...listingCss,
    '@media (prefers-color-scheme:dark){.pfs-footer__badge--aidir img{filter:invert(1) hue-rotate(180deg)}}',
    '.pfs-footer__news{display:flex;justify-content:center}',
    '.pfs-footer__sub{display:flex;align-items:center;gap:.35rem;margin:0;flex-wrap:wrap;justify-content:center}',
    '.pfs-footer__sub label{font:inherit;font-size:.8125rem;color:var(--pfs-footer-muted)}',
    '.pfs-footer__sub input[type=email]{box-sizing:border-box;appearance:none;font:inherit;font-size:.875rem;line-height:1.4;color:inherit;background:color-mix(in srgb,currentColor 8%,transparent);width:13.5rem;max-width:62vw;padding:.4rem .65rem;border:0;border-radius:.35rem}',
    '.pfs-footer__sub input[type=email]:hover{background:color-mix(in srgb,currentColor 11%,transparent)}',
    '.pfs-footer__sub input[type=email]::placeholder{color:var(--pfs-footer-muted);opacity:1}',
    '.pfs-footer__sub input[type=email]:focus-visible{outline:2px solid color-mix(in srgb,currentColor 58%,transparent);outline-offset:2px}',
    '.pfs-footer__sub button{font:inherit;font-size:.8125rem;color:var(--pfs-footer-muted);background:transparent;padding:.2rem .6rem;border:1px solid color-mix(in srgb,currentColor 25%,transparent);border-radius:.35rem;cursor:pointer}',
    '.pfs-footer__sub button:hover,.pfs-footer__sub button:focus-visible{color:inherit}',
    '.pfs-footer__hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}',
    '.pfs-footer__sub+.pfs-footer__sublink{display:none}',
    '.pfs-footer__msg{flex-basis:100%;text-align:center;font-size:.8125rem;color:var(--pfs-footer-muted)}',
    '.pfs-footer__msg:empty{display:none}',
    '.pfs-footer__msg[data-state=ok]{color:inherit}',
    '.pfs-footer__msg[data-state=error]{color:#d92d20;color:light-dark(#b42318,#f97066)}',
    '.pfs-footer__copy{margin:0;color:var(--pfs-footer-muted)}',
    '.pfs-footer__copy a{color:inherit}',
    '.pfs-footer__tagline{display:inline-block;white-space:nowrap}',
    '.pfs-footer__brand{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-inline:.35rem;padding:2px 4px;border-radius:3px;background:#202124;line-height:0}',
    '.pfs-footer__brand img{display:block;width:20px;height:11px;max-width:none}',
  ].join(''),
  link: '<a href="{{href}}"{{#rel}} rel="{{rel}}"{{/rel}}>{{label}}</a>',
  footer: [
    '<footer class="pfs-footer" data-pfs-footer="{{version}}">',
    '{{#css}}<style{{#nonce}} nonce="{{nonce}}"{{/nonce}}>{{{css}}}</style>{{/css}}',
    '<div class="pfs-footer__inner">',
    '{{#links}}<nav class="pfs-footer__links" aria-label="Footer">{{{links}}}</nav>{{/links}}',
    '<nav class="pfs-footer__links" aria-label="Profullstack products"><a href="https://profullstack.com/stack/build">Agentic site builder</a><a href="https://crawlproof.com/surveys">CrawlProof Surveys</a></nav>',
    '<nav class="webring pfs-footer__ring" aria-label="{{ring_name}} webring">',
    '<a href="{{previous}}" rel="prev" title="Previous site">&lt;&lt;</a>',
    '<a href="{{ring}}">{{ring_name}}</a>',
    '<a href="{{next}}" rel="next" title="Next site">&gt;&gt;</a>',
    '</nav>',
    // The newsletter form comes from render.js ({{{subscribe}}}). Installs older than 0.3.0 cannot render
    // it and show the plain link instead; when the form is there, CSS hides the link.
    '<div class="pfs-footer__news">{{{subscribe}}}<a class="pfs-footer__sublink" href="https://pit.world/subscribe?site={{site}}">Newsletter</a></div>',
    // Every site shows the built.indie, PwaMart and SaaSRow icons, linked to its own listing. The PwaMart link
    // (pwamart.com/for?site=<site>/) is also the site's PwaMart ownership proof, and the SaaSRow link
    // (saasrow.pwa.pit.world/for?site=<site>/) is the backlink a free SaaSRow listing needs to stay live.
    // They live in the template,
    // not the renderer, so every install gets them from the CDN with no redeploy.
    '<nav class="pfs-footer__badges pfs-footer__ours" aria-label="Our directories">',
    '<a class="pfs-footer__badge pfs-footer__badge--publisher pfs-footer__badge--default" href="https://built.indie.pit.world/for?site={{site}}"><img src="https://built.indie.pit.world/favicon.svg" alt="Find this site on built.indie" width="32" height="32" loading="lazy"></a>',
    '<a class="pfs-footer__badge pfs-footer__badge--publisher pfs-footer__badge--default" href="https://pwamart.com/for?site={{site}}"><img src="https://pwamart.com/icon.svg" alt="Find this site on PwaMart" width="32" height="32" loading="lazy"></a>',
    '<a class="pfs-footer__badge pfs-footer__badge--publisher pfs-footer__badge--default" href="https://saasrow.pwa.pit.world/for?site={{site}}"><img src="https://saasrow.pwa.pit.world/icon-192.png" alt="Find this site on SaaSRow" width="32" height="32" loading="lazy"></a>',
    '</nav>',
    '<nav class="pfs-footer__strip" aria-label="Badges and launch directories" data-pfs-site="{{site}}"><div class="pfs-footer__badges pfs-footer__track">',
    // First in the strip (0.10.1), so the two rows of icons are what a visitor sees at rest. Behind the wide
    // badges a site with many listings (c0mpute.com has a screenful) never showed them.
    // Every launch directory we submit to (directories.js), as an ordinary followed link.
    '<span class="pfs-footer__dirs">',
    directoryLinks,
    '</span>',
    // The holi.days Advent calendar badge (2026-12-03), tagged with the site it is shown on. holi.days cuts
    // ?ref= down to the host (https://a.test/ counts as a.test), so {{site}} credits each site's own domain
    // on the referral leaderboard with no new placeholder, and it is the badge link a free door needs.
    '<a class="pfs-footer__badge pfs-footer__badge--holidays" href="https://holi.days.pit.world/c/advent/2026?ref={{site}}"><img src="https://holi.days.pit.world/badge/advent.svg" alt="On the holi.days Advent calendar" width="200" height="44" loading="eager"></a>',
    '{{{badges}}}',
    // Each site's own listings (listings.js), tagged with whose they are: a site shows only its own.
    listingBadges,
    '</div></nav>',
    '<p class="pfs-footer__copy pfs-footer__contact"><a href="tel:+18885264640">Call +1-888-526-4640</a> &middot; <a href="sms:+19166599471">Text +1-916-659-9471</a></p>',
    '<p class="pfs-footer__copy">&copy; {{years}} <a class="pfs-footer__brand" href="https://profullstack.com/" title="Profullstack, Inc."><img src="https://profullstack.com/assets/logo.svg" alt="" width="20" height="11" loading="lazy"></a> <a href="{{owner_url}}">{{owner_name}}</a>{{#tagline}} <span class="pfs-footer__tagline">&middot; {{tagline}}</span>{{/tagline}}</p>',
    '</div>',
    '</footer>',
  ].join(''),
  // Shared Profullstack links every site shows after any site-specific links.
  houseLinks: [
    { label: 'Find a pro', href: 'https://pit.world/pro' },
    { label: 'Book a call', href: 'https://outreachgraph.com/calendar/chovy' },
    { label: 'Terms', href: 'https://profullstack.com/terms' },
    { label: 'Privacy', href: 'https://profullstack.com/privacy' },
    { label: 'Media', href: 'https://profullstack.com/media' },
    { label: 'GitHub', href: 'https://github.com/profullstack', rel: 'noopener noreferrer' },
    { label: 'Discord', href: 'https://discord.gg/U7dEXfBA3s', rel: 'noopener noreferrer' },
    { label: 'X', href: 'https://x.com/profullstackinc', rel: 'noopener noreferrer' },
    { label: 'Events', href: 'https://luma.com/profullstack', rel: 'noopener noreferrer' },
    { label: 'Register for Event', href: 'https://luma.com/mergenlaunch', rel: 'noopener noreferrer' },
    { label: 'PairUX', href: 'https://pairux.com/@profullstack', rel: 'noopener noreferrer' },
    { label: 'Moshcoding', href: 'https://pairux.com/@moshcoding', rel: 'noopener noreferrer' },
  ],
};
