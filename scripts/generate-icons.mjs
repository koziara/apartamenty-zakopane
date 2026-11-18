// Run with `node scripts/generate-icons.mjs`; requires rsvg-convert (librsvg).
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const logo = readFileSync(`${publicDir}img/logo-dark.svg`, 'utf8');
// Preserve the complete black logo, including its outlined lettering and definitions.
if (!logo.includes('viewBox="0 0 2139 973"')) throw new Error('Black logo dimensions changed; check icon placement.');
const logoBody = logo.slice(logo.indexOf('>') + 1, logo.lastIndexOf('</svg>'));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="white"/>
  <svg x="26" y="151" width="460" height="210" viewBox="0 0 2139 973">
    ${logoBody}
  </svg>
</svg>\n`;
writeFileSync(`${publicDir}favicon.svg`, svg);
// New artwork gets a new pathname, including for browsers that retain favicon URLs.
const version = createHash('sha256').update(svg).digest('hex').slice(0, 12);
const basename = `favicon-full-logo-${version}`;
writeFileSync(`${publicDir}${basename}.svg`, svg);

const render = size => execFileSync('rsvg-convert', ['--width', String(size), '--height', String(size), `${publicDir}favicon.svg`]);
for (const [name, size] of [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  const png = render(size);
  writeFileSync(`${publicDir}${name}`, png);
  writeFileSync(`${publicDir}${basename}-${size}.png`, png);
}

const sizes = [16, 32, 48, 64];
const frames = sizes.map(render);
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
frames.forEach((frame, i) => {
  const entry = 6 + i * 16;
  header[entry] = sizes[i];
  header[entry + 1] = sizes[i];
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(frame.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += frame.length;
});
const ico = Buffer.concat([header, ...frames]);
writeFileSync(`${publicDir}favicon.ico`, ico);
writeFileSync(`${publicDir}${basename}.ico`, ico);
writeFileSync(`${publicDir}${basename}-32.png`, frames[1]);

const indexPath = `${publicDir}index.html`;
const index = readFileSync(indexPath, 'utf8');
const iconLinks = /    <link rel="icon"[\s\S]*?    <link rel="apple-touch-icon"[^>]*>/;
if (!iconLinks.test(index)) throw new Error('Icon links not found in index.html.');
writeFileSync(indexPath, index.replace(iconLinks,
  `    <link rel="icon" href="%PUBLIC_URL%/${basename}.ico" sizes="16x16 32x32 48x48 64x64" />\n` +
  `    <link rel="icon" type="image/png" sizes="32x32" href="%PUBLIC_URL%/${basename}-32.png" />\n` +
  `    <link rel="icon" type="image/svg+xml" sizes="any" href="%PUBLIC_URL%/${basename}.svg" />\n` +
  `    <link rel="apple-touch-icon" sizes="180x180" href="%PUBLIC_URL%/${basename}-180.png">`));

const manifestPath = `${publicDir}manifest.json`;
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
manifest.icons = [
  { src: `${basename}.ico`, sizes: '64x64 48x48 32x32 16x16', type: 'image/x-icon' },
  ...[192, 512].map(size => ({ src: `${basename}-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any' })),
];
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Generated and linked ${basename}`);
