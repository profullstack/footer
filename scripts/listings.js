// Writes src/listings.js from SubmitFleet, where the listings and their ids are kept (product page,
// "Live listings"). Installs older than 0.9.0 only know what is in the template, so run this and
// release when a site gets a new listing: node scripts/listings.js [more hosts...]
import { writeFileSync } from 'node:fs';
import current from '../src/listings.js';

const hosts = [...new Set([...Object.keys(current), ...process.argv.slice(2)])].sort();
const out = {};
for (const host of hosts) {
  const res = await fetch(`https://submitfleet.pwa.pit.world/badges/${host}.json`);
  if (!res.ok) throw new Error(`${host}: HTTP ${res.status}`);
  const { listings } = await res.json();
  // Badges a directory asked for (attrs) are read live by the site itself: here they would weigh on every page of every site.
  const kept = listings.filter((l) => !l.attrs);
  if (kept.length) out[host] = kept;
  console.log(`${host}: ${listings.length}`);
}
writeFileSync(new URL('../src/listings.js', import.meta.url), `// Written by scripts/listings.js from SubmitFleet. Do not edit by hand.\nexport default ${JSON.stringify(out, null, 2)};\n`);
