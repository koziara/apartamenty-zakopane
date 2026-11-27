import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { createRouting } from '../src/i18n/routing-core.mjs';

export const routeSlugs = JSON.parse(await readFile(new URL('../src/i18n/routeSlugs.json', import.meta.url), 'utf8'));
export const { localizePath, legacySlugs, languageFromPath } = createRouting(routeSlugs);
export const SITE = 'https://www.apartamentydolinastrazyska.pl';
const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const apartments = JSON.parse(await readFile(new URL('../src/lists/apartmentList.json', import.meta.url), 'utf8'));
const languageConfig = JSON.parse(await readFile(new URL('../src/i18n/languageConfig.json', import.meta.url), 'utf8'));
export const languages = Object.keys(languageConfig);
if (JSON.stringify(languages.slice().sort()) !== JSON.stringify(Object.keys(routeSlugs).sort())) {
  throw new Error('Every website language must have localized route slugs.');
}
export const pages = ['/', '/Rezerwacje', '/Kontakt', '/Szlaki', '/Zima', '/Atrakcje', '/Morskie-Oko', '/Termy', ...apartments.filter(a => a.visible !== false).map(a => `/Apartament/${a.apartmentId}`)];
export const routes = languages.flatMap(lang => pages.map(page => localizePath(page, lang)));
export const fileForRoute = route => route.endsWith('/') ? `${route}index.html` : `${route}.html`;

export async function writeRoutingFiles(outDir) {
  const apache = [];
  const netlify = ['# Generated from src/i18n/routeSlugs.json. Legacy URLs retain their query strings.'];
  for (const lang of languages) {
    const prefix = lang === 'pl' ? '' : `${lang}/`;
    for (const [key, oldSlug] of Object.entries(legacySlugs)) {
      const source = `${prefix}${oldSlug}`;
      const target = encodeURI(`/${prefix}${routeSlugs[lang][key]}`);
      if (key === 'apartment') {
        apache.push(`RewriteRule ^${source}/([0-9]+)/?$ ${target}/$1 [R=301,L,NE]`);
        apache.push(`RewriteRule ^${prefix}${routeSlugs[lang][key]}/([0-9]+)/$ ${target}/$1 [R=301,L,NE]`);
        netlify.push(`/${source}/:id ${target}/:id 301`);
        netlify.push(`/${source}/:id/ ${target}/:id 301`);
      } else {
        apache.push(`RewriteRule ^${source}/?$ ${target} [R=301,L,NE]`);
        apache.push(`RewriteRule ^${prefix}${routeSlugs[lang][key]}/$ ${target} [R=301,L,NE]`);
        netlify.push(`/${source} ${target} 301`);
        netlify.push(`/${source}/ ${target} 301`);
      }
    }
  }
  const template = (await readFile(join(publicDir, '.htaccess'), 'utf8'))
    .replace(/\n# BEGIN LOCALIZED ROUTES[\s\S]*?# END LOCALIZED ROUTES\n*/g, '\n\n');
  await writeFile(join(outDir, '.htaccess'), template.replace('RewriteEngine On',
    `RewriteEngine On\n# BEGIN LOCALIZED ROUTES\n# Generated from src/i18n/routeSlugs.json.\n${apache.join('\n')}\n# END LOCALIZED ROUTES\n`));
  for (const route of routes.filter(route => !route.endsWith('/'))) {
    netlify.push(`${encodeURI(route)}/ ${encodeURI(route)} 301`);
    netlify.push(`${encodeURI(route)} ${encodeURI(fileForRoute(route))} 200`);
  }
  netlify.push('/* /404.html 404');
  await writeFile(join(outDir, '_redirects'), netlify.join('\n') + '\n');
}

async function updateInitialTheme() {
  const file = join(publicDir, 'index.html');
  const lightSlugs = [...new Set(['Rezerwacje', 'Kontakt', ...Object.values(routeSlugs)
    .flatMap(slugs => [slugs.reservations, slugs.contact])].map(slug => slug.toLowerCase()))];
  const html = await readFile(file, 'utf8');
  await writeFile(file, html.replace(/(?:var segments = [^\n]*;\n\s*)?var cream = [^\n]*;/,
    `var segments = decodeURI(location.pathname).split('/').filter(Boolean);\n` +
    `        var cream = ${JSON.stringify(lightSlugs)}.indexOf((segments[segments.length - 1] || '').toLowerCase()) !== -1;`));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await writeRoutingFiles(publicDir);
  await updateInitialTheme();
  console.log('Localized hosting redirects and initial page colors updated');
}
