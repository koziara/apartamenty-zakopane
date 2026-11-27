// Runs after `react-scripts build`: pre-renders every route to static HTML and writes sitemap.xml
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, copyFile, readdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import puppeteer from 'puppeteer';
import { SITE, languages, pages, routes, localizePath, languageFromPath, fileForRoute, writeRoutingFiles } from './route-config.mjs';

const BUILD = new URL('../build/', import.meta.url).pathname;
await writeRoutingFiles(BUILD);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf' };

// the hero preload and the intro script must request the same hashed files the CSS uses, or the browser downloads them twice
const media = await readdir(join(BUILD, 'static/media'));
let shellHtml = await readFile(join(BUILD, 'index.html'), 'utf8');
for (const name of ['house', 'house-mobile']) {
  const file = media.find(f => new RegExp(`^${name}\\.[0-9a-f]+\\.webp$`).test(f));
  if (file) shellHtml = shellHtml.replaceAll(`/img/${name}.webp`, `/static/media/${file}`);
}
await writeFile(join(BUILD, 'index.html'), shellHtml);

// the app shell doubles as the 404 page (see public/.htaccess)
await copyFile(join(BUILD, 'index.html'), join(BUILD, '404.html'));
const shell = join(BUILD, '404.html');

// local static server with SPA fallback, only used while snapshotting
const server = createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  let file = join(BUILD, pathname);
  if (!file.startsWith(BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = shell;
  res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
  res.end(await readFile(file));
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
const fileFor = route => join(BUILD, fileForRoute(route));

try {
  for (const route of routes) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    // reduced motion keeps the final review scores and visible cards in the snapshot
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.setRequestInterception(true);
    // third-party scripts (booking widget, fonts) are not part of the snapshot
    page.on('request', req => (req.url().startsWith(origin) ? req.continue() : req.abort()));
    await page.goto(origin + route, { waitUntil: 'networkidle0' });
    await page.waitForSelector('#root > *');
    const metadata = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      lang: document.documentElement.lang,
    }));
    if (metadata.canonical !== new URL(route, SITE).href || metadata.lang !== languageFromPath(route)) {
      throw new Error(`Incorrect page metadata for ${route}: ${JSON.stringify(metadata)}`);
    }
    // undo what the page did to itself so the saved copy starts like a fresh visit: the intro replays in order,
    // fonts stay non-blocking, and the hero photo preload is chosen again at runtime (phone and desktop use different files)
    const html = '<!DOCTYPE html>' + await page.evaluate(() => {
      document.documentElement.classList.remove('hero-gate', 'photo-ready', 'text-ready');
      document.querySelectorAll('link[rel="preload"][as="image"]').forEach(link => link.remove());
      // two text nodes in a row (JSX such as {label} <Icon/>) merge into one when parsed again, which React reads as a mismatch;
      // an empty comment between them is what React's own server renderer writes, and hydration skips it
      const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
      const texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      texts.forEach(text => {
        if (text.previousSibling?.nodeType === Node.TEXT_NODE) text.before(document.createComment(''));
      });
      const fonts = document.getElementById('gf');
      if (fonts) fonts.setAttribute('media', 'print');
      return document.documentElement.outerHTML;
    });
    await mkdir(dirname(fileFor(route)), { recursive: true });
    await writeFile(fileFor(route), html);
    await page.close();
    console.log('pre-rendered', route);
  }
} finally {
  await browser.close();
  server.close();
}

const today = new Date().toISOString().slice(0, 10);
const loc = (lang, page) => new URL(localizePath(page, lang), SITE).href;
const alt = page => languages.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${loc(l, page)}"/>`)
  .concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${loc('pl', page)}"/>`).join('\n');
const urls = pages.flatMap(page => languages.map(lang =>
  `  <url>\n    <loc>${loc(lang, page)}</loc>\n    <lastmod>${today}</lastmod>\n${alt(page)}\n  </url>`));
await writeFile(join(BUILD, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log('sitemap.xml written');
