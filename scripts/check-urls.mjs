// Checks that every URL of the old Statiq site exists in the new build (dist/).
// Mimics Azure Static Web Apps: "/x" serves "x/index.html" when it exists.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const urls = readFileSync(new URL('./legacy-urls.txt', import.meta.url), 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
const resolve = (url) => {
  const p = join(dist, decodeURIComponent(url));
  if (existsSync(p) && statSync(p).isFile()) return p;
  if (existsSync(join(p, 'index.html'))) return join(p, 'index.html');
  return null;
};
const missing = urls.filter((u) => !resolve(u));
console.log(`${urls.length - missing.length}/${urls.length} anciennes URL trouvées.`);
if (missing.length) { console.log('Manquantes :\n' + missing.join('\n')); process.exit(1); }
