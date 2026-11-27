// Shared by React and the Node build; the caller supplies the JSON slug mapping.
export function createRouting(routeSlugs) {
  const legacySlugs = { reservations: 'Rezerwacje', contact: 'Kontakt', trails: 'Szlaki', apartment: 'Apartament', winter: 'Zima', attractions: 'Atrakcje', morskieOko: 'Morskie-Oko', thermalPools: 'Termy' };
  const decodeSegment = value => {
    try { return decodeURIComponent(value); } catch { return value; }
  };
  const languageFromPath = pathname => {
    const first = pathname.split('/')[1];
    return Object.prototype.hasOwnProperty.call(routeSlugs, first) ? first : 'pl';
  };
  // Accept internal paths or any localized URL; retain IDs, query and hash.
  const localizePath = (to, lang = 'pl') => {
    if (!to.startsWith('/') || to.startsWith('//')) return to;
    const [, pathname, suffix] = to.match(/^([^?#]*)(.*)$/);
    const parts = pathname.split('/').slice(1);
    if (Object.prototype.hasOwnProperty.call(routeSlugs, parts[0])) parts.shift();
    const slug = decodeSegment(parts[0] || '').toLowerCase();
    const key = Object.keys(legacySlugs).find(key =>
      legacySlugs[key].toLowerCase() === slug ||
      Object.values(routeSlugs).some(routes => routes[key].toLowerCase() === slug));
    if (key) {
      parts[0] = routeSlugs[lang][key];
      if (parts[parts.length - 1] === '') parts.pop();
    }
    const path = parts.join('/');
    const prefix = lang === 'pl' ? '' : `/${lang}`;
    return (path ? `${prefix}/${path}` : `${prefix}/`) + suffix;
  };
  return { localizePath, languageFromPath, decodeSegment, legacySlugs };
}
